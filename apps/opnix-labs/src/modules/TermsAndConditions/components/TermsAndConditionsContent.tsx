import { SectionBadge } from '@/shared';
import { cn } from '@/lib/utils';

export interface TermsAndConditionsContentProps {
  className?: string;
}

export function TermsAndConditionsContent({ className }: TermsAndConditionsContentProps) {
  const lastUpdated = 'October 2026';

  const sections = [
    {
      id: 'agreement',
      title: '1. Agreement to Terms',
      content:
        'By accessing our website (opnixlabs.com) or engaging OpnixLabs for engineering, design, or consulting services, you agree to be bound by these Terms and Conditions and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using this site and our services.',
    },
    {
      id: 'services',
      title: '2. Services & Engagements',
      content:
        'OpnixLabs provides digital engineering, full-stack software development, cloud infrastructure architecture, and UI/UX design services. The specific scope, deliverables, milestones, and commercial terms of any bespoke client project will be governed by a separate Statement of Work (SOW) or Master Services Agreement (MSA).',
    },
    {
      id: 'ip',
      title: '3. Intellectual Property Rights',
      content:
        'Unless otherwise specified in a signed agreement, all custom code, design assets, and deliverables created specifically for a client upon full settlement of project fees will become the intellectual property of the client. OpnixLabs retains ownership of pre-existing frameworks, developer tooling, reusable modules, and proprietary internal libraries utilized during the engagement.',
    },
    {
      id: 'user-obligations',
      title: '4. Client Responsibilities',
      content:
        'Clients agree to provide accurate project specifications, necessary API credentials, assets, and timely feedback required to meet agreed milestones. OpnixLabs is not liable for project delays caused by client inaction or delayed asset deliveries.',
    },
    {
      id: 'warranty',
      title: '5. Disclaimer of Warranties',
      content:
        'Our public website and exploratory content are provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied. While we strive for 100% uptime and modern security practices, we do not warrant that our website will be uninterrupted or error-free.',
    },
    {
      id: 'limitation',
      title: '6. Limitation of Liability',
      content:
        'In no event shall OpnixLabs or its directors, employees, or partners be liable for any indirect, incidental, consequential, special, or punitive damages arising out of your access to or inability to access our website or services.',
    },
    {
      id: 'modifications',
      title: '7. Revisions and Modifications',
      content:
        'OpnixLabs reserves the right to revise or update these Terms and Conditions at any time without prior notice. By continuing to use our website or services after revisions are posted, you agree to be bound by the updated terms.',
    },
    {
      id: 'contact-info',
      title: '8. Contact Information',
      content:
        'If you have questions regarding these Terms and Conditions, please reach out to our legal and operations team at shivam@opnixlabs.com or through our contact page.',
    },
  ];

  return (
    <article className={cn('max-w-3xl mx-auto w-full text-foreground', className)}>
      {/* Header */}
      <div className="text-center mb-10 sm:mb-14">
        <SectionBadge text="Legal" />
        <h1 className="text-xl sm:text-2xl md:text-3xl tracking-tight text-white mb-2 sm:mb-3">
          Terms and Conditions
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

export default TermsAndConditionsContent;
