import { SectionBadge } from '@/shared';
import { cn } from '@/lib/utils';

export interface PrivacyPolicyContentProps {
  className?: string;
}

export function PrivacyPolicyContent({ className }: PrivacyPolicyContentProps) {
  const lastUpdated = 'October 2026';

  const sections = [
    {
      id: 'collection',
      title: '1. Information We Collect',
      content:
        'When you submit inquiries through our contact form, book a consultation, or communicate with OpnixLabs, we may collect personal details including your full name, business email address, company name, and project requirements. We also collect anonymized technical analytics (such as browser type and device metrics) to ensure optimal website performance.',
    },
    {
      id: 'use',
      title: '2. How We Use Your Information',
      content:
        'We use collected information solely to evaluate project requirements, respond to inquiries, provide customized proposals, manage active client engagements, and improve our engineering workflows. We never sell, rent, or trade your personal data to third parties for marketing purposes.',
    },
    {
      id: 'data-protection',
      title: '3. Data Security & Confidentiality',
      content:
        'Security and confidentiality are foundational at OpnixLabs. We implement industry-standard encryption in transit (TLS/HTTPS) and at rest, access controls, and strict internal confidentiality agreements to safeguard your sensitive project details and communications.',
    },
    {
      id: 'third-party',
      title: '4. Third-Party Services',
      content:
        'We may use trusted third-party cloud infrastructure providers (such as hosting networks, email delivery gateways, and analytics tools) that operate under strict privacy compliance (including GDPR and CCPA standards) to deliver our services.',
    },
    {
      id: 'cookies',
      title: '5. Cookies & Local Storage',
      content:
        'We use minimal, essential cookies and browser local storage strictly required for theme preferences (dark/light mode) and site security. We do not use intrusive cross-site tracking cookies.',
    },
    {
      id: 'rights',
      title: '6. Your Data Rights',
      content:
        'Depending on your jurisdiction, you have the right to request access to the personal data we hold about you, request corrections, or request complete deletion of your records from our active communications database.',
    },
    {
      id: 'updates',
      title: '7. Policy Changes',
      content:
        'OpnixLabs may update this Privacy Policy from time to time to reflect technological or regulatory changes. Any modifications will be posted directly to this page with an updated revision date.',
    },
    {
      id: 'privacy-contact',
      title: '8. Contact Us Regarding Privacy',
      content:
        'If you have questions, concerns, or requests regarding this Privacy Policy or how your data is handled, please contact our data privacy team at shivam@opnixlabs.com.',
    },
  ];

  return (
    <article className={cn('max-w-3xl mx-auto w-full text-foreground', className)}>
      {/* Header */}
      <div className="text-center mb-10 sm:mb-14">
        <SectionBadge text="Privacy" />
        <h1 className="text-xl sm:text-2xl md:text-3xl tracking-tight text-white mb-2 sm:mb-3">
          Privacy Policy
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
            <p className="text-sm sm:text-base text-neutral-300/90 leading-relaxed font-normal">
              {section.content}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}

export default PrivacyPolicyContent;
