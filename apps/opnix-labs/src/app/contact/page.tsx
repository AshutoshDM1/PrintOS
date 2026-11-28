import type { Metadata } from 'next';
import Contact from '@/modules/Contact/Contact';

import { contactMetadata } from '@/metadata';

export const metadata: Metadata = contactMetadata;

export default function ContactPage() {
  return <Contact />;
}
