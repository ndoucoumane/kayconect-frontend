import { brand } from '@/constants/brand';
import { AudiencesSection } from '@/features/marketing/components/AudiencesSection';
import { BusinessSection } from '@/features/marketing/components/BusinessSection';
import { ComparisonSection } from '@/features/marketing/components/ComparisonSection';
import { FaqSection } from '@/features/marketing/components/FaqSection';
import { FeaturesSection } from '@/features/marketing/components/FeaturesSection';
import { FinalCtaSection } from '@/features/marketing/components/FinalCtaSection';
import { HeroSection } from '@/features/marketing/components/HeroSection';
import { HighlightsSection } from '@/features/marketing/components/HighlightsSection';
import { HowItWorksSection } from '@/features/marketing/components/HowItWorksSection';
import { WhySection } from '@/features/marketing/components/WhySection';

const description =
  'Créez votre carte de visite numérique, partagez vos coordonnées par lien ou QR Code et transformez chaque rencontre professionnelle en opportunité.';

export function HomePage() {
  return (
    <>
      {/* React 19 place ces balises dans <head>. */}
      <title>{`${brand.name} — Carte de visite numérique professionnelle`}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={`${brand.name} — ${brand.tagline}`} />
      <meta property="og:description" content={description} />

      <HeroSection />
      <HighlightsSection />
      <WhySection />
      <HowItWorksSection />
      <FeaturesSection />
      <AudiencesSection />
      <BusinessSection />
      <ComparisonSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
