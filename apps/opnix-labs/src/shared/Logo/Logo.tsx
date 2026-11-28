import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <Image
      src="/logo/opnixlabs-logo-light.webp"
      alt="OpnixLabs Logo"
      width={40}
      height={40}
      priority
      className={cn('size-7 object-contain shrink-0', className)}
    />
  );
}

export * from './BrandLogoMenu';
export default Logo;
