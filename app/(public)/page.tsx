import { HomeHero } from "@/components/home/home-hero";
import { GovernorateNotice } from "@/components/home/governorate-notice";
import { HowItWorks } from "@/components/home/how-it-works";
import { TrustPillars } from "@/components/home/trust-pillars";
import { FeaturedCases } from "@/components/home/featured-cases";
import { FooterLinks } from "@/components/shell/public-shell";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <GovernorateNotice />
      <HomeHero />
      <FeaturedCases />
      <HowItWorks />
      <TrustPillars />
      <div className="md:hidden">
        <FooterLinks className="px-0 py-2" />
      </div>
    </div>
  );
}