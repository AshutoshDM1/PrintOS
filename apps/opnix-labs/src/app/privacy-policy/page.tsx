import type { Metadata } from 'next';
import PrivacyPolicy from '@/modules/PrivacyPolicy/PrivacyPolicy';
import { privacyPolicyMetadata } from '@/metadata';

export const metadata: Metadata = privacyPolicyMetadata;

export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
