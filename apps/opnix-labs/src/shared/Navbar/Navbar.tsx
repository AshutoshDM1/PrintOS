'use client';

import { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { BrandLogoMenu } from '../Logo/Logo';

import { BrandButton } from '../BrandButton/BrandButton';
import Section from '../Section/Section';

const navItems = [
  { label: 'Contact us', href: '/contact' },
  { label: 'Case Studies', href: '/#case-studies' },
  { label: 'Blogs', href: '/blogs' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="w-full z-50 transition-colors duration-200 relative">
      <Section className="py-6">
        <div className="hidden lg:grid lg:grid-cols-3 items-center">
          {/* Left: Navigation Links */}
          <nav className="flex items-center gap-7 lg:gap-9 justify-start">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200 relative group py-1"
              >
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-foreground transition-all duration-200 group-hover:w-full opacity-60" />
              </Link>
            ))}
          </nav>

          {/* Center: Brand Logo + Name with Right-Click Context Menu */}
          <div className="flex items-center justify-center">
            <BrandLogoMenu
              logoClassName="size-9"
              textClassName="font-remark text-2xl sm:text-3xl"
            />
          </div>

          {/* Right: CTA BrandButton */}
          <div className="flex items-center justify-end">
            <BrandButton href="https://cal.com/opnixlabs" size="md">
              Book a call
            </BrandButton>
          </div>
        </div>

        {/* Mobile Navbar Header */}
        <div className="flex lg:hidden items-center justify-between">
          <BrandLogoMenu
            logoClassName="size-6"
            textClassName="font-remark text-xl text-accent-foreground/80"
          />

          <div className="flex items-center gap-3">
            <BrandButton href="https://cal.com/opnixlabs">Book a call</BrandButton>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="relative flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-accent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex flex-col items-center justify-center gap-1">
                <span
                  className={cn(
                    'h-[1.5px] w-4 rounded-full bg-foreground transition-all duration-200',
                    mobileMenuOpen && 'rotate-45 translate-y-[5.5px]',
                  )}
                />
                <span
                  className={cn(
                    'h-[1.5px] w-4 rounded-full bg-foreground transition-all duration-200',
                    mobileMenuOpen && 'opacity-0',
                  )}
                />
                <span
                  className={cn(
                    'h-[1.5px] w-4 rounded-full bg-foreground transition-all duration-200',
                    mobileMenuOpen && '-rotate-45 translate-y-[-5.5px]',
                  )}
                />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute top-full inset-x-5 mt-2 rounded-2xl p-5 border border-border bg-popover/95 text-popover-foreground shadow-lg backdrop-blur-xl transition-all duration-200 animate-in fade-in slide-in-from-top-2">
            <nav className="flex flex-col gap-3">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-base font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                >
                  {item.label}
                </Link>
              ))}

              <div className="pt-3 border-t border-border">
                <BrandButton
                  href="https://cal.com/opnixlabs"
                  size="md"
                  className="w-full"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Book a call
                </BrandButton>
              </div>
            </nav>
          </div>
        )}
      </Section>
    </header>
  );
}

export default Navbar;
