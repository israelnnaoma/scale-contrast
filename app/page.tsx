import { Providers } from "@/components/providers";
import AuditSection from "@/components/sections/AuditSection";
import ContrastSection from "@/components/sections/ContrastSection";
import ScaleSection from "@/components/sections/ScaleSection";
import ProofSection from "@/components/sections/ProofSection";
import {
  CriteriaStrip,
  CtaSection,
  LimitsSection,
  SiteFooter,
  SiteNav,
} from "@/components/sections/StaticSections";

export default function Page() {
  return (
    <Providers>
      <SiteNav />
      <main className="page">
        <div className="home">
        <AuditSection />
        <CriteriaStrip />
        <ContrastSection />
        <ScaleSection />
        <ProofSection />
        <LimitsSection />
        <CtaSection />
        </div>
      </main>
      <SiteFooter />
    </Providers>
  );
}
