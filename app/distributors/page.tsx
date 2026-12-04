import type { Metadata } from "next";
import DistributorPage from "@/components/distributors/DistributorPage";
import "./distributors.css";

export const metadata: Metadata = {
  metadataBase: new URL((process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.arcadelx.com").replace(/\/$/, "")),
  title: "Become an ARCADELX Distributor",
  description: "Build a gaming business in your territory with ARCADELX kiosks, location partnerships, recurring revenue share, and dedicated distributor support.",
  alternates: { canonical: "/distributors" },
  openGraph: {
    title: "ARCADELX Distributor Opportunity",
    description: "Own your territory. Build your gaming business with ARCADELX.",
    url: "/distributors",
    images: [{ url: "/limitless-gaming-updated.png", width: 1672, height: 941, alt: "ARCADELX gaming experience" }],
  },
};

export default function Page() {
  return <DistributorPage />;
}
