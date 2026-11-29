import { cn } from '@/lib/utils';
import { SectionBadge } from '@/shared';

export interface TermsAndConditionsContentProps {
  className?: string;
}

export function TermsAndConditionsContent({ className }: TermsAndConditionsContentProps) {
  const lastUpdated = 'November 2026';

  const sections = [
    {
      id: 'agreement',
      title: '1. Agreement to Terms',
      content:
        'By accessing our website (printos.com) or ordering custom printed products through PrintOS, you agree to be bound by these Terms and Conditions and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using this site and our services.',
    },
    {
      id: 'services',
      title: '2. Products & Custom Orders',
      content:
        'PrintOS manufactures custom physical printed products including labels & stickers, race & event numbers, MTB boards, rubber stamps, trophies, and laser-cut work. Production begins only after order confirmation and digital proof approval where applicable.',
    },
    {
      id: 'ip',
      title: '3. Artwork & Intellectual Property Rights',
      content:
        'You retain full ownership of all logos, designs, and artwork you upload or create on PrintOS. By submitting artwork for printing, you represent that you hold the necessary rights or licenses to reproduce it. PrintOS retains ownership of its platform, templates, and proprietary tooling.',
    },
    {
      id: 'user-obligations',
      title: '4. Customer Responsibilities & Proofs',
      content:
        'Customers are responsible for reviewing dimensions, materials, quantities, spelling, and cut lines during digital proof approval. PrintOS is not liable for errors present in customer-approved proofs or low-resolution artwork supplied by the customer.',
    },
    {
      id: 'warranty',
      title: '5. Disclaimer of Warranties',
      content:
        'Our website and online customization tools are provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied. Minor color variations between screen displays and physical printed substrates may occur.',
    },
    {
      id: 'limitation',
      title: '6. Limitation of Liability',
      content:
        'In no event shall PrintOS or its directors, employees, or partners be liable for any indirect, incidental, consequential, special, or punitive damages arising out of your access to or inability to access our website or products.',
    },
    {
      id: 'modifications',
      title: '7. Revisions and Modifications',
      content:
        'PrintOS reserves the right to revise or update these Terms and Conditions at any time without prior notice. By continuing to use our website or services after revisions are posted, you agree to be bound by the updated terms.',
    },
    {
      id: 'contact-info',
      title: '8. Contact Information',
      content:
        'If you have questions regarding these Terms and Conditions, please reach out to our team at hello@printos.com or through our contact page.',
    },
  ];

  return (
    <article className={cn('max-w-3xl mx-auto w-full text-foreground', className)}>
      <div className="text-center mb-10 sm:mb-14">
        <SectionBadge text="Legal" />
        <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-foreground mb-2 sm:mb-3">
          Terms and Conditions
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

export default TermsAndConditionsContent;
