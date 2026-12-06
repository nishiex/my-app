"use client";
import { usePathname } from "next/navigation";
import SiteHeader from "./Siteheader";
import SiteFooter from "./Sitefooter";
import ContactUsSection from "./ContactUsSection";
import LenisProvider from "./LenisProvider";

export default function MarketingShell({ children }: { children: React.ReactNode }) {
  const path = usePathname().replace(/\/$/, "");
  const campaign = ["/events", "/location-partners", "/corporates", "/real-estate"].includes(path);
  if (campaign) return <main className="flex-1">{children}</main>;
  return <><SiteHeader /><LenisProvider /><main className="flex-1">{children}</main><ContactUsSection /><SiteFooter /></>;
}
