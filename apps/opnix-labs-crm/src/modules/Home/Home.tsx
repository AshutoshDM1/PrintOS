import { PageMeta } from '@/shared';
import { HeroSection } from './components/HeroSection';

export function Home() {
  return (
    <main className="flex min-h-svh flex-col justify-center bg-background">
      <PageMeta
        title="OpnixLabs CRM"
        siteName={null}
        description="Internal CRM workspace for managing leads, blogs, case studies, and profiles."
        noIndex
      />
      <HeroSection />
    </main>
  );
}
