import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { leadSchema } from '@/lib/landing/schema';
import { configs } from '@/lib/landing/content';
import { POST as deliverEmail } from '../contact/route';
import { isAllowedRequestOrigin } from '../request-origin';
export const runtime='nodejs';
const attempts=new Map<string,{count:number;expires:number}>();
const delivered=new Map<string,number>();
const pending=new Set<string>();
export async function POST(request:NextRequest){
 if(!isAllowedRequestOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403});
 if(!request.headers.get('content-type')?.startsWith('application/json'))return NextResponse.json({error:'Expected JSON form data.'},{status:415});
 const now=Date.now();for(const [key,value] of attempts)if(value.expires<now)attempts.delete(key);for(const [key,value] of delivered)if(value<now)delivered.delete(key);
 // Configure your reverse proxy to overwrite X-Forwarded-For. Limits are per Node process.
 const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
 const ipKey=createHash('sha256').update(ip).digest('hex');
 const limit=attempts.get(ipKey)||{count:0,expires:now+600000};
 if(limit.count>=5)return NextResponse.json({error:'Too many attempts. Please try again in ten minutes.'},{status:429,headers:{'Retry-After':'600'}});
 limit.count++;attempts.set(ipKey,limit);
 if(Number(request.headers.get('content-length')||0)>16000)return NextResponse.json({error:'The form is too large.'},{status:413});
 let raw:unknown;
 try{const reader=request.body?.getReader();if(!reader)throw new Error('Empty body');let length=0;const chunks:Uint8Array[]=[];while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>16000){await reader.cancel();return NextResponse.json({error:'The form is too large.'},{status:413});}chunks.push(value);}raw=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{return NextResponse.json({error:'Invalid form data.'},{status:400});}
 const parsed=leadSchema.safeParse(raw);if(!parsed.success)return NextResponse.json({error:'Please check your form fields and privacy consent.'},{status:400});
 const data=parsed.data;if(data.website)return NextResponse.json({error:'Unable to accept this submission.'},{status:400});
 const token=request.headers.get('idempotency-key');if(!token||!/^[\w-]{16,100}$/.test(token))return NextResponse.json({error:'Please reload the page and try again.'},{status:400});
 const id=createHash('sha256').update(`${data.source}:${token}`).digest('hex');
 if(delivered.has(id))return NextResponse.json({ok:true});
 if(pending.has(id))return NextResponse.json({error:'Your enquiry is already being processed. Please wait before retrying.'},{status:409});
 pending.add(id);
 try{
  const webhook=process.env.ARCADELX_LEAD_WEBHOOK_URL;
  if(webhook){
   if(new URL(webhook).protocol!=='https:')throw new Error('Webhook must use HTTPS');
   const result=await fetch(webhook,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':id,...(process.env.ARCADELX_LEAD_WEBHOOK_TOKEN?{Authorization:`Bearer ${process.env.ARCADELX_LEAD_WEBHOOK_TOKEN}`}:{})},body:JSON.stringify({...data,website:undefined,receivedAt:new Date().toISOString()}),signal:AbortSignal.timeout(20000),redirect:'error'});
   if(!result.ok)return NextResponse.json({error:'We could not deliver your enquiry. Please try again or email info@arcadelx.games.'},{status:502});
  }else{
   const c=configs[data.source];
   const message=[`Landing page: /${data.source}/`,...c.fields.map(f=>`${f.label}: ${data.details[f.name]}`),`Additional requirements: ${data.message||'None'}`,`Privacy consent: accepted at ${new Date().toISOString()}`,`Campaign attribution: ${JSON.stringify(data.utm)}`].join('\n');
   const forwarded=new NextRequest(new URL('/api/contact',request.url),{method:'POST',headers:{'Content-Type':'application/json','Origin':request.nextUrl.origin,'X-Forwarded-For':ip,'Idempotency-Key':token},body:JSON.stringify({name:data.name,email:data.email,phone:data.phone,inquiry:data.source==='location-partners'?'Host a kiosk':data.source==='corporates'?'Request a demo':'Pricing and orders',message,website:''})});
   const response=await deliverEmail(forwarded);if(!response.ok)return response;
  }
  delivered.set(id,Date.now()+600000);return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'Delivery is temporarily unavailable. Please try again or email info@arcadelx.games.'},{status:502});}
 finally{pending.delete(id);}
}
