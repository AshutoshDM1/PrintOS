'use client';

import type React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Sticker } from '@/shared';

interface SocialLink {
  name: string;
  href: string;
  icon: React.ReactNode;
}

const socialLinks: SocialLink[] = [
  {
    name: 'WhatsApp',
    href: 'https://wa.me/910000000000',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12.031 2C6.516 2 2.031 6.484 2.031 12c0 1.93.547 3.734 1.5 5.281L2 22l4.891-1.5a9.957 9.957 0 0 0 5.14 1.406c5.516 0 10-4.484 10-10s-4.484-10-10-10zm0 18.281c-1.688 0-3.266-.469-4.625-1.281l-.328-.203-2.922.906.922-2.844-.219-.344a8.219 8.219 0 0 1-1.281-4.516c0-4.578 3.719-8.281 8.281-8.281 4.578 0 8.281 3.703 8.281 8.281 0 4.563-3.703 8.281-8.281 8.281zm4.547-6.203c-.25-.125-1.469-.719-1.688-.813-.234-.078-.406-.125-.578.125-.172.25-.672.813-.813.984-.156.172-.313.188-.563.063-.25-.125-1.047-.391-1.984-1.234-.734-.656-1.234-1.469-1.375-1.719-.141-.25-.016-.391.109-.516.109-.109.25-.281.375-.422.125-.141.172-.234.25-.406.078-.172.047-.328-.016-.453-.063-.125-.578-1.391-.797-1.922-.219-.516-.438-.453-.594-.453h-.516c-.172 0-.453.063-.688.328-.234.25-.906.891-.906 2.172s.938 2.516 1.063 2.688c.141.172 1.844 2.828 4.469 3.969.625.266 1.109.438 1.484.563.625.203 1.203.172 1.656.109.5-.078 1.469-.609 1.688-1.203.203-.594.203-1.094.141-1.203-.047-.109-.219-.172-.469-.297z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com/company/printos',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.6 1.6 0 0 0 1.6-1.6c0-.88-.72-1.6-1.6-1.6a1.6 1.6 0 0 0-1.6 1.6c0 .88.72 1.6 1.6 1.6m1.39 9.74v-8.37H5.07v8.37h2.78z" />
      </svg>
    ),
  },
  {
    name: 'X',
    href: 'https://x.com/printos',
    icon: (
      <svg className="size-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export function ContactInfo({ className }: { className?: string } = {}) {
  return (
    <div
      className={cn(
        'flex flex-col justify-between rounded-3xl border border-border bg-[#FFE875]/45 p-8 sm:p-10 lg:p-12 text-foreground min-h-115 md:min-h-130 shadow-sm',
        className,
      )}
    >
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-foreground">
            Reach out today
          </h1>
          <Sticker name="peace-hand" size={48} rotate={10} />
        </div>
        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-muted-foreground max-w-sm">
          Have a custom print order, bulk event quote, or artwork question? Our print team is here
          to help.
        </p>
      </div>

      {/* Contact Details List */}
      <div className="my-8 sm:my-10 space-y-6">
        <div>
          <span className="block text-xs font-normal text-muted-foreground mb-1">Email:</span>
          <a
            href="mailto:hello@printos.com"
            className="text-base sm:text-lg font-medium text-foreground hover:text-muted-foreground transition-colors"
          >
            hello@printos.com
          </a>
        </div>

        <div>
          <span className="block text-xs font-normal text-muted-foreground mb-1">Phone:</span>
          <a
            href="tel:+910000000000"
            className="text-base sm:text-lg font-medium text-foreground hover:text-muted-foreground transition-colors"
          >
            +91 00000 00000
          </a>
        </div>

        <div>
          <span className="block text-xs font-normal text-muted-foreground mb-1">Office:</span>
          <p className="text-base sm:text-lg font-medium text-foreground">New Delhi, India</p>
        </div>
      </div>

      {/* Social Follow */}
      <div>
        <span className="block text-xs font-normal text-muted-foreground mb-3">Follow Us:</span>
        <div className="flex items-center gap-2.5">
          {socialLinks.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.name}
              className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition-all duration-200 hover:scale-105 hover:bg-neutral-950 hover:text-white active:scale-95 shadow-xs"
            >
              {item.icon}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ContactInfo;
