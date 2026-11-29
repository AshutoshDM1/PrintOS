import { cn } from '@/lib/utils';
import { SectionBadge } from '@/shared';

export interface PrivacyPolicyContentProps {
  className?: string;
}

export function PrivacyPolicyContent({ className }: PrivacyPolicyContentProps) {
  const lastUpdated = 'November 2026';

  const sections = [
    {
      id: 'collection',
      title: '1. Information We Collect',
      content:
        'When you create an account, place a print order, upload artwork, or contact PrintOS, we collect personal details including your name, email address, shipping address, and order specifications. We also collect anonymized technical analytics (such as browser type and device metrics) to ensure optimal website performance.',
    },
    {
      id: 'use',
      title: '2. How We Use Your Information',
      content:
        'We use collected information solely to process and manufacture your print orders, generate digital proofs, provide order tracking, support repeat ordering, and respond to inquiries. We never sell, rent, or trade your personal data to third parties for marketing purposes.',
    },
    {
      id: 'data-protection',
      title: '3. Data Security & Confidentiality',
      content:
        'Security and confidentiality are foundational at PrintOS. We implement industry-standard encryption in transit (TLS/HTTPS) and at rest, access controls, and strict internal safeguards to protect your artwork files and order details.',
    },
    {
      id: 'third-party',
      title: '4. Third-Party Services',
      content:
        'We may use trusted third-party infrastructure providers (such as hosting networks, payment processors, shipping carriers, and email delivery gateways) operating under strict privacy compliance to fulfill your orders.',
    },
    {
      id: 'cookies',
      title: '5. Cookies & Local Storage',
      content:
        'We use minimal, essential cookies and browser local storage strictly required for session state, cart persistence, and site preferences. We do not use intrusive cross-site tracking cookies.',
    },
    {
      id: 'rights',
      title: '6. Your Data Rights',
      content:
        'Depending on your jurisdiction, you have the right to request access to the personal data we hold about you, request corrections, or request complete deletion of your account and records.',
    },
    {
      id: 'updates',
      title: '7. Policy Changes',
      content:
        'PrintOS may update this Privacy Policy from time to time to reflect operational or regulatory changes. Any modifications will be posted directly to this page with an updated revision date.',
    },
    {
      id: 'privacy-contact',
      title: '8. Contact Us Regarding Privacy',
      content:
        'If you have questions, concerns, or requests regarding this Privacy Policy or how your data is handled, please contact our privacy team at hello@printos.com.',
    },
  ];

  return (
    <article className={cn('max-w-3xl mx-auto w-full text-foreground', className)}>
      <div className="text-center mb-10 sm:mb-14">
        <SectionBadge text="Privacy" />
        <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-foreground mb-2 sm:mb-3">
          Privacy Policy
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
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-normal">
              {section.content}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}

export default PrivacyPolicyContent;
