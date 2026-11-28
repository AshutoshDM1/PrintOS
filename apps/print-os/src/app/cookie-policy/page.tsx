import type { Metadata } from 'next';
import CookiePolicy from '@/modules/CookiePolicy/CookiePolicy';
import { cookiePolicyMetadata } from '@/metadata';

export const metadata: Metadata = cookiePolicyMetadata;

export default function CookiePolicyPage() {
  return <CookiePolicy />;
}
