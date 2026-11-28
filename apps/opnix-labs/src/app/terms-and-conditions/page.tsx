import type { Metadata } from 'next';
import TermsAndConditions from '@/modules/TermsAndConditions/TermsAndConditions';
import { termsAndConditionsMetadata } from '@/metadata';

export const metadata: Metadata = termsAndConditionsMetadata;

export default function TermsAndConditionsPage() {
  return <TermsAndConditions />;
}
