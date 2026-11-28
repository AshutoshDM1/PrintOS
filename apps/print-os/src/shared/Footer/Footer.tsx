'use client';
import Link from 'next/link';
import { Section } from '@/shared';

const navigationLinks = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/#about' },
  { label: 'Technologies', href: '/#tech-stack' },
  { label: 'How We Work', href: '/#how-we-work' },
  { label: 'Brand Guidelines', href: '/brand' },
];

const quickLinks = [
  { label: 'Why Choose Us', href: '/#why-choose' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Book a call', href: 'https://cal.com/opnixlabs' },
];

const legalLinks = [
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Cookie Policy', href: '/cookie-policy' },
  { label: 'Brand Guidelines', href: '/brand' },
];

const connectLinks = [
  {
    label: 'WhatsApp',
    href: 'https://wa.me/919220103099',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24">
        <path d="M12.031 2C6.516 2 2.031 6.484 2.031 12c0 1.93.547 3.734 1.5 5.281L2 22l4.891-1.5a9.957 9.957 0 0 0 5.14 1.406c5.516 0 10-4.484 10-10s-4.484-10-10-10zm0 18.281c-1.688 0-3.266-.469-4.625-1.281l-.328-.203-2.922.906.922-2.844-.219-.344a8.219 8.219 0 0 1-1.281-4.516c0-4.578 3.719-8.281 8.281-8.281 4.578 0 8.281 3.703 8.281 8.281 0 4.563-3.703 8.281-8.281 8.281zm4.547-6.203c-.25-.125-1.469-.719-1.688-.813-.234-.078-.406-.125-.578.125-.172.25-.672.813-.813.984-.156.172-.313.188-.563.063-.25-.125-1.047-.391-1.984-1.234-.734-.656-1.234-1.469-1.375-1.719-.141-.25-.016-.391.109-.516.109-.109.25-.281.375-.422.125-.141.172-.234.25-.406.078-.172.047-.328-.016-.453-.063-.125-.578-1.391-.797-1.922-.219-.516-.438-.453-.594-.453h-.516c-.172 0-.453.063-.688.328-.234.25-.906.891-.906 2.172s.938 2.516 1.063 2.688c.141.172 1.844 2.828 4.469 3.969.625.266 1.109.438 1.484.563.625.203 1.203.172 1.656.109.5-.078 1.469-.609 1.688-1.203.203-.594.203-1.094.141-1.203-.047-.109-.219-.172-.469-.297z" />
      </svg>
    ),
  },
  {
    label: 'Twitter / X',
    href: 'https://x.com/opnixlabs',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/company/opnixlabs',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.6 1.6 0 0 0 1.6-1.6c0-.88-.72-1.6-1.6-1.6a1.6 1.6 0 0 0-1.6 1.6c0 .88.72 1.6 1.6 1.6m1.39 9.74v-8.37H5.07v8.37h2.78z" />
      </svg>
    ),
  },
];

export function Footer() {
  return (
    <footer className="w-full bg-background border-t border-neutral-800/60 pt-16 sm:pt-20 pb-10 sm:pb-12">
      <Section className="flex flex-col">
        {/* 4-Column Navigation Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 lg:gap-12">
          {/* Column 1: Navigate */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm sm:text-base font-semibold text-white tracking-tight">
              Navigate
            </h4>
            <ul className="flex flex-col gap-3">
              {navigationLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-sm text-neutral-400 hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm sm:text-base font-semibold text-white tracking-tight">
              Quick Links
            </h4>
            <ul className="flex flex-col gap-3">
              {quickLinks.map((link) => {
                const isExternal = link.href.startsWith('http');
                return (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="text-xs sm:text-sm text-neutral-400 hover:text-white transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm sm:text-base font-semibold text-white tracking-tight">Legal</h4>
            <ul className="flex flex-col gap-3">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-sm text-neutral-400 hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Connect */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm sm:text-base font-semibold text-white tracking-tight">
              Connect
            </h4>
            <ul className="flex flex-col gap-3">
              {connectLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2.5 text-xs sm:text-sm text-neutral-400 hover:text-white transition-colors duration-200"
                  >
                    <span className="flex size-4 items-center justify-center shrink-0 text-neutral-400 group-hover:text-white transition-colors">
                      {link.icon}
                    </span>
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Divider & Copyright / Attribution Bar with Indexing Links */}
        <div className="border-t border-neutral-800/80 pt-8 sm:pt-10 mt-14 sm:mt-18 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-neutral-400">
          <p>© 2026 OpnixLabs. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-neutral-400">
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms
            </Link>
            <span className="text-neutral-700">•</span>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <span className="text-neutral-700">•</span>
            <Link href="/cookie-policy" className="hover:text-white transition-colors">
              Cookies
            </Link>
            <span className="text-neutral-700">•</span>
            <Link
              href="/sitemap.xml"
              target="_blank"
              className="hover:text-white transition-colors"
            >
              Sitemap
            </Link>
            <span className="text-neutral-700">•</span>
            <Link href="/robots.txt" target="_blank" className="hover:text-white transition-colors">
              Robots.txt
            </Link>
            <span className="text-neutral-700">•</span>
            <Link href="/llms.txt" target="_blank" className="hover:text-white transition-colors">
              LLMs.txt
            </Link>
          </div>
          <p>
            Created by <span className="font-semibold text-white">Opnixlabs Team</span>
          </p>
        </div>
      </Section>
    </footer>
  );
}

export default Footer;
