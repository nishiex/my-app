import type { Metadata } from 'next';
import LandingPage from '@/components/landing/LandingPage';
import { configs } from '@/lib/landing/content';
const config=configs['corporates'];
export const metadata:Metadata={title:config.title+' '+config.highlight,description:config.description,alternates:{canonical:'/corporates/'},openGraph:{title:config.title+' '+config.highlight,description:config.description,url:'/corporates/',images:[{url:config.hero,width:1672,height:941,alt:config.audience}]},twitter:{card:'summary_large_image',title:config.title+' '+config.highlight,description:config.description,images:[config.hero]}};
export default function Page(){return <LandingPage slug="corporates"/>;}
