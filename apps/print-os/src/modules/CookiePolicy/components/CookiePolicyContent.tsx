import { SectionBadge } from '@/shared';
import { cn } from '@/lib/utils';

export interface CookiePolicyContentProps {
  className?: string;
}

export function CookiePolicyContent({ className }: CookiePolicyContentProps) {
  const lastUpdated = 'October 2026';

  const sections = [
    {
      id: 'what-are-cookies',
      title: '1. What Are Cookies & Local Storage',
      content:
        'Cookies and local storage are small text files or data key-values stored on your browser or device when you visit websites. They help websites remember your preferences, keep you logged in, and improve your navigation experience.',
    },
    {
      id: 'how-we-use-cookies',
      title: '2. How OpnixLabs Uses Cookies',
      content:
        'OpnixLabs uses only essential, lightweight browser storage technologies. We do not use third-party behavioral ad trackers or cross-site tracking cookies. We prioritize minimal data retention and high user privacy.',
    },
    {
      id: 'types-of-cookies',
      title: '3. Categories of Cookies We Use',
      content:
        '• Essential & Functional: Used to remember user interface preferences such as Dark / Light theme selection and accessibility configurations.\n• Security & Authentication: Used to secure communication forms and prevent cross-site request forgery.\n• Anonymized Analytics: Privacy-friendly metrics to monitor page load speeds, error rates, and site availability.',
    },
    {
      id: 'third-party-cookies',
      title: '4. Third-Party Integrations',
      content:
        'If you interact with external services through our site (such as WhatsApp, LinkedIn, or GitHub repository links), those platforms may place their own cookies according to their respective privacy policies.',
    },
    {
      id: 'managing-cookies',
      title: '5. Managing & Disabling Cookies',
      content:
        'You can choose to disable or purge cookies through your individual browser settings (Chrome, Safari, Firefox, Edge). Note that disabling essential local storage may reset your visual theme preferences (e.g. defaulting to system theme).',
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
        'If you have questions or inquiries regarding our use of cookies and storage technologies, feel free to reach out to us at shivam@opnixlabs.com.',
    },
  ];

  return (
    <article className={cn('max-w-3xl mx-auto w-full text-foreground', className)}>
      {/* Header */}
      <div className="text-center mb-10 sm:mb-14">
        <SectionBadge text="Cookies" />
        <h1 className="text-xl sm:text-2xl md:text-3xl tracking-tight text-white mb-2 sm:mb-3">
          Cookie Policy
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400">
          Last updated: <span className="text-neutral-200">{lastUpdated}</span>
        </p>
      </div>

      {/* Clean Editorial Sections */}
      <div className="flex flex-col gap-8 sm:gap-10">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="flex flex-col gap-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
              {section.title}
            </h2>
            <p className="text-sm sm:text-base text-neutral-300/90 leading-relaxed font-normal whitespace-pre-line">
              {section.content}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}

export default CookiePolicyContent;
