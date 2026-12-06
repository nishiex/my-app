/* Backend regression checks. Delivery is mocked: this script never sends email or calls a CRM. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const {NextRequest,NextResponse} = require('next/server');
function load(file,imports={},globals={}){
 const exports={};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 vm.runInNewContext(code,{exports,require:name=>imports[name]||require(name),process:{env:{}},Buffer,URL,Date,Map,Set,JSON,AbortSignal,...globals},{filename:file});return exports;
}
const content=load('lib/landing/content.ts');
const schema=load('lib/landing/schema.ts',{'./content':content});
const payload=slug=>({source:slug,name:'Test Person',email:'qa@example.com',phone:'+91 98765 43210',details:Object.fromEntries(content.configs[slug].fields.map(f=>[f.name,f.options?.[0]||(f.type==='date'?'2027-01-10':'Test detail')])),message:'Test only',consent:true,website:'',utm:{utm_source:'qa'}});
let checks=0;function check(value,message){assert.ok(value,message);checks++;}
(async()=>{
 for(const slug of Object.keys(content.configs)){
  const data=payload(slug);check(schema.leadSchema.safeParse(data).success,slug+' valid');
  check(!schema.leadSchema.safeParse({...data,phone:'123'}).success,'short phone');
  check(!schema.leadSchema.safeParse({...data,consent:false}).success,'consent required');
  check(!schema.leadSchema.safeParse({...data,details:{}}).success,'audience fields required');
 }
 let calls=0;let emailBody;let fail=false;
 const route=load('app/api/landing-leads/route.ts',{'@/lib/landing/schema':schema,'@/lib/landing/content':content,'../contact/route':{POST:async r=>{calls++;emailBody=await r.json();return NextResponse.json(fail?{error:'Delivery unavailable'}:{ok:true},{status:fail?503:200});}}});
 const request=(data=payload('events'),ip='1',origin='http://localhost:3000',key='test-idempotency-key-123456')=>new NextRequest('http://localhost:3000/api/landing-leads',{method:'POST',headers:{'Content-Type':'application/json','Origin':origin,'X-Forwarded-For':ip,'Idempotency-Key':key},body:JSON.stringify(data)});
 check((await route.POST(request())).status===200,'success after accepted delivery');check(calls===1,'one delivery');check(emailBody.message.includes('/events/')&&emailBody.message.includes('utm_source'),'source and UTM forwarded');
 check((await route.POST(request())).status===200&&calls===1,'idempotent duplicate');
 check((await route.POST(request(payload('events'),'2','https://evil.example'))).status===403,'cross origin denied');
 check((await route.POST(request({...payload('events'),consent:false},'3'))).status===400,'invalid server payload');
 check((await route.POST(request({...payload('events'),website:'bot.example'},'4'))).status===400,'honeypot denied');
 fail=true;check((await route.POST(request(payload('corporates'),'5','http://localhost:3000','new-idempotency-key-123456'))).status===503,'delivery failure never succeeds');
 for(let i=0;i<5;i++)await route.POST(request({},'6'));
 check((await route.POST(request({},'6'))).status===429,'rate limit includes failed attempts');
 check((await route.POST(request({...payload('events'),message:'x'.repeat(17000)},'7'))).status===413,'actual body size limit');
 console.log(`${checks} backend checks passed; no external delivery performed.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
