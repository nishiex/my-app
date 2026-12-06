import type { Metadata } from 'next';
import LandingPage from '@/components/landing/LandingPage';
import { configs } from '@/lib/landing/content';
const config=configs['events'];
export const metadata:Metadata={title:config.title+' '+config.highlight,description:config.description,alternates:{canonical:'/events/'},openGraph:{title:config.title+' '+config.highlight,description:config.description,url:'/events/',images:[{url:config.hero,width:1672,height:941,alt:config.audience}]},twitter:{card:'summary_large_image',title:config.title+' '+config.highlight,description:config.description,images:[config.hero]}};
export default function Page(){return <LandingPage slug="events"/>;}
