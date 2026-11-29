import { cn } from '@/lib/utils';
import { SectionBadge } from '@/shared';

export interface CookiePolicyContentProps {
  className?: string;
}

export function CookiePolicyContent({ className }: CookiePolicyContentProps) {
  const lastUpdated = 'November 2026';

  const sections = [
    {
      id: 'what-are-cookies',
      title: '1. What Are Cookies & Local Storage',
      content:
        'Cookies and local storage are small text files or data key-values stored on your browser or device when you visit websites. They help websites remember your preferences, keep your cart intact, and improve your navigation experience.',
    },
    {
      id: 'how-we-use-cookies',
      title: '2. How PrintOS Uses Cookies',
      content:
        'PrintOS uses only essential, lightweight browser storage technologies. We do not use third-party behavioral ad trackers or cross-site tracking cookies. We prioritize minimal data retention and user privacy.',
    },
    {
      id: 'types-of-cookies',
      title: '3. Categories of Cookies We Use',
      content:
        '• Essential & Functional: Used to remember user interface preferences, cart items, and typography settings.\n• Security & Authentication: Used to secure sign-in sessions, forms, and prevent cross-site request forgery.\n• Anonymized Analytics: Privacy-friendly metrics to monitor page load speeds, error rates, and site availability.',
    },
    {
      id: 'third-party-cookies',
      title: '4. Third-Party Integrations',
      content:
        'If you interact with external services through our site, those platforms may place their own cookies according to their respective privacy policies.',
    },
    {
      id: 'managing-cookies',
      title: '5. Managing & Disabling Cookies',
      content:
        'You can choose to disable or purge cookies through your individual browser settings (Chrome, Safari, Firefox, Edge). Note that disabling essential local storage may reset your preferences or cart state.',
    },
    {
      id: 'updates',
      title: '6. Changes to This Cookie Policy',
      content:
        'We may occasionally revise this Cookie Policy to reflect technical, operational, or legal requirements. Updates will take effect immediately upon publication on this page.',
    },
    {
      id: 'contact',
      title: '7. Contact Us',
      content:
        'If you have questions or inquiries regarding our use of cookies and storage technologies, feel free to reach out to us at hello@printos.com.',
    },
  ];

  return (
    <article className={cn('max-w-3xl mx-auto w-full text-foreground', className)}>
      <div className="text-center mb-10 sm:mb-14">
        <SectionBadge text="Cookies" />
        <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-foreground mb-2 sm:mb-3">
          Cookie Policy
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Last updated: <span className="text-foreground">{lastUpdated}</span>
        </p>
      </div>

      <div className="flex flex-col gap-8 sm:gap-10">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="flex flex-col gap-2.5">
            <h2 className="font-heading text-base sm:text-lg font-medium text-foreground tracking-tight">
              {section.title}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-normal whitespace-pre-line">
              {section.content}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}

export default CookiePolicyContent;
