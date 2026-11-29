'use client';
import { Section } from '@/shared/Section/Section';
import { ContactInfo, ContactForm } from './components';

export function Contact() {
  return (
    <main className="flex-1 flex items-center justify-center py-8 sm:py-12 md:py-16 selection:bg-primary selection:text-primary-foreground">
      <Section className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch max-w-6xl mx-auto">
          <ContactInfo className="order-2 lg:order-1" />
          <ContactForm className="order-1 lg:order-2" />
        </div>
      </Section>
    </main>
  );
}

export default Contact;
