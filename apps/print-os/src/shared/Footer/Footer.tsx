'use client';

import Link from 'next/link';
import { Logo } from '../Logo/Logo';
import Section from '../Section/Section';

const PRODUCT_LINKS = [
  { title: 'Labels & Stickers', href: '/products/labels-stickers' },
  { title: 'Race & Event Numbers', href: '/products/race-event-numbers' },
  { title: 'MTB Boards', href: '/products/mtb-boards' },
  { title: 'Stamps', href: '/products/stamps' },
  { title: 'Trophies', href: '/products/trophies' },
  { title: 'Laser-cut Work', href: '/products/laser-cut-work' },
] as const;

const EXPLORE_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Contact Us', href: '/contact' },
] as const;

const ACCOUNT_AND_LEGAL_LINKS = [
  { label: 'Sign In', href: '/sign-in' },
  { label: 'Saved Designs', href: '/designs' },
  { label: 'My Orders', href: '/orders' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
] as const;

export function Footer() {
  return (
    <footer className="w-full bg-background border-t border-border pt-16 sm:pt-20 pb-10 sm:pb-12">
      <Section className="flex flex-col">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          {/* Column 1: Brand */}
          <div className="flex flex-col gap-3">
            <Link href="/" className="inline-flex items-center gap-2.5 w-fit">
              <Logo className="size-8 shrink-0" />
              <span className="font-heading text-xl text-foreground tracking-tight">Print OS</span>
            </Link>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
              Custom physical printing for creators, teams, and events. Configure specs, approve
              your proof, and order with confidence.
            </p>
          </div>

          {/* Column 2: Products */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-medium text-foreground tracking-tight">Products</h4>
            <ul className="flex flex-col gap-2.5">
              {PRODUCT_LINKS.map((category) => (
                <li key={category.href}>
                  <Link
                    href={category.href}
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Explore */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-medium text-foreground tracking-tight">Explore</h4>
            <ul className="flex flex-col gap-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Account & Legal */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-medium text-foreground tracking-tight">
              Account &amp; Legal
            </h4>
            <ul className="flex flex-col gap-2.5">
              {ACCOUNT_AND_LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Print OS. All rights reserved.</p>
          <p>Your ideas, printed into reality.</p>
        </div>
      </Section>
    </footer>
  );
}

export default Footer;
