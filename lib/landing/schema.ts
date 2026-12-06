import { z } from 'zod';
import { configs } from './content';
export const leadSchema = z.object({
 source: z.enum(['events','location-partners','corporates','real-estate']),
 name:z.string().trim().min(2,'Enter your full name.').max(100),
 email:z.string().trim().email('Enter a valid email address.').max(254),
 phone:z.string().trim().regex(/^\+?[\d\s().-]+$/,'Enter a valid phone number.').refine(v => {const n=v.replace(/\D/g,'').length; return n>=7 && n<=15;},'Use 7–15 digits, including your country code.').max(30),
 details:z.record(z.string().max(60),z.string().trim().max(300)),
 message:z.string().trim().max(3000), consent:z.literal(true,{error:'Please accept the privacy disclosure.'}),
 website:z.string().max(200), utm:z.record(z.string().max(30),z.string().max(300)).refine(v=>Object.keys(v).length<=8),
}).superRefine((data,ctx)=>{
 for(const field of configs[data.source].fields){
  const value=data.details[field.name];
  if(!field.optional && !value)ctx.addIssue({code:'custom',path:['details',field.name],message:`Please complete ${field.label.toLowerCase()}.`});
  else if(value && field.options && !field.options.includes(value))ctx.addIssue({code:'custom',path:['details',field.name],message:'Choose a listed option.'});
  else if(value && field.type==='date' && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value))))ctx.addIssue({code:'custom',path:['details',field.name],message:'Enter a valid date.'});
 }
});
