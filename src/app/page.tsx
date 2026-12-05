import { PageShell } from "@/components/layout/PageShell";
import { DESTINATIONS } from "@/data/destinations";
import { Hero } from "@/features/home/Hero";
import { Faq, FinalCta, HowItWorks, PrivacyBand, Sources } from "@/features/home/Sections";

export default function HomePage() {
  const countryCount = DESTINATIONS.length;
  const malariaCount = DESTINATIONS.filter((d) => d.malaria !== null).length;
  return (
    <PageShell>
      <Hero countryCount={countryCount} />
      <HowItWorks />
      <Sources countryCount={countryCount} malariaCount={malariaCount} />
      <PrivacyBand />
      <Faq />
      <FinalCta />
    </PageShell>
  );
}
