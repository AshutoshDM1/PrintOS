'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, LogOut, Palette, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { Logo } from '../Logo/Logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Section from '../Section/Section';

const PRODUCT_LINKS = [
  {
    title: 'Labels & Stickers',
    tagline: 'Die-cut, vinyl & packaging',
    href: '/products/labels-stickers',
  },
  {
    title: 'Race & Event Numbers',
    tagline: 'Marathon bibs & event IDs',
    href: '/products/race-event-numbers',
  },
  { title: 'MTB Boards', tagline: 'Handlebar & race plates', href: '/products/mtb-boards' },
  { title: 'Stamps', tagline: 'Rubber, logo & business', href: '/products/stamps' },
  { title: 'Trophies', tagline: 'Engraved & acrylic awards', href: '/products/trophies' },
  { title: 'Laser-cut Work', tagline: 'Wood, acrylic & signage', href: '/products/laser-cut-work' },
] as const;

const NAV_LINKS = [
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Contact', href: '/contact' },
] as const;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full bg-background/85 backdrop-blur-md transition-colors duration-200">
      <Section className="py-4">
        <div className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left: Navigation Links + Products Dropdown */}
          <nav className="flex items-center gap-7 justify-start">
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
                <span>Products</span>
                <ChevronDown className="size-3.5 shrink-0" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" sideOffset={10} className="w-64 rounded-2xl p-2">
                {PRODUCT_LINKS.map((category) => (
                  <DropdownMenuItem
                    key={category.href}
                    render={<Link href={category.href} />}
                    className="flex flex-col items-start gap-0.5 rounded-xl px-3 py-2 cursor-pointer"
                  >
                    <span className="text-sm font-medium text-foreground">{category.title}</span>
                    <span className="text-xs text-muted-foreground">{category.tagline}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="whitespace-nowrap text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200 py-1"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Center: Print OS Wordmark */}
          <div className="flex items-center justify-center">
            <Link
              href="/"
              aria-label="Print OS Home"
              className="inline-flex items-center gap-2.5 whitespace-nowrap select-none group"
            >
              <Logo className="size-8 shrink-0" />
              <span className="font-heading text-2xl tracking-tight text-foreground">Print OS</span>
            </Link>
          </div>

          {/* Right: Account, Orders & Primary CTA */}
          <div className="flex items-center justify-end gap-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  href="/orders"
                  className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                >
                  My Orders
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="Account menu"
                    title={user?.email ?? 'Account'}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-accent transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <User className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    sideOffset={10}
                    className="w-52 rounded-2xl p-1.5"
                  >
                    <DropdownMenuItem
                      render={<Link href="/designs" />}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium cursor-pointer"
                    >
                      <Palette className="size-3.5 text-muted-foreground" />
                      <span>Saved Designs</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      render={<Link href="/profile" />}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium cursor-pointer"
                    >
                      <User className="size-3.5 text-muted-foreground" />
                      <span>My Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={signOut}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-destructive focus:text-destructive cursor-pointer"
                    >
                      <LogOut className="size-3.5" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Link
                href="/sign-in"
                aria-label="Sign in"
                title="Sign in"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <User className="size-4" />
              </Link>
            )}
            <Link
              href="/#products"
              className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-neutral-950 px-4 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Explore Products
            </Link>
          </div>
        </div>

        {/* Mobile Navbar Header */}
        <div className="flex lg:hidden items-center justify-between">
          <Link
            href="/"
            aria-label="Print OS Home"
            className="inline-flex items-center gap-2 select-none"
          >
            <Logo className="size-7" />
            <span className="font-heading text-xl text-foreground tracking-tight">Print OS</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href={isAuthenticated ? '/profile' : '/sign-in'}
              aria-label={isAuthenticated ? 'My Profile' : 'Sign in'}
              title={isAuthenticated ? 'My Profile' : 'Sign in'}
              className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-accent transition-colors"
            >
              <User className="size-4" />
            </Link>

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
          <div className="lg:hidden absolute top-full inset-x-4 mt-2 rounded-2xl p-5 border border-border bg-popover text-popover-foreground shadow-lg">
            <nav className="flex flex-col gap-1">
              <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Products</p>
              {PRODUCT_LINKS.map((category) => (
                <Link
                  key={category.href}
                  href={category.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-accent transition-colors"
                >
                  {category.title}
                </Link>
              ))}

              <div className="my-2 h-px bg-border" />

              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                >
                  {item.label}
                </Link>
              ))}

              <Link
                href="/designs"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                Saved Designs
              </Link>

              <Link
                href="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                Drafts &amp; Orders
              </Link>

              <Link
                href={isAuthenticated ? '/profile' : '/sign-in'}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                {isAuthenticated ? 'My Profile' : 'Account / Sign In'}
              </Link>

              <div className="pt-3">
                <Link
                  href="/#products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
                >
                  Explore Products
                </Link>
              </div>
            </nav>
          </div>
        )}
      </Section>
    </header>
  );
}

export default Navbar;
