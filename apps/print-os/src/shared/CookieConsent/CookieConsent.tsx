'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'printos_cookie_consent';

export interface CookieConsentProps {
  className?: string;
}

export function CookieConsent({ className }: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem(STORAGE_KEY);
      if (!consent) {
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 1000);
        return () => clearTimeout(timer);
      }
    } catch {
      // In case localStorage is blocked
    }
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem(STORAGE_KEY, 'accepted');
    } catch {
      // Ignore write errors
    }
    setIsVisible(false);
  };

  const handleDecline = () => {
    try {
      localStorage.setItem(STORAGE_KEY, 'declined');
    } catch {
      // Ignore write errors
    }
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          role="region"
          aria-label="Cookie consent"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.25, ease: [0.21, 0.47, 0.32, 0.98] }}
          className={cn(
            'fixed bottom-4 left-4 sm:bottom-6 sm:right-6 z-50',
            'w-[calc(100vw-2rem)] max-w-100',
            'p-4.5 sm:p-5 rounded-none border-0',
            'bg-neutral-900/95 backdrop-blur-xl text-foreground',
            'shadow-2xl shadow-black/80',
            'flex flex-col gap-3',
            className,
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-white tracking-tight">Privacy & Cookies</span>
          </div>

          {/* Body */}
          <p className="text-xs text-neutral-300/90 leading-relaxed font-normal">
            We use essential cookies to ensure site functionality and security. Learn more in our{' '}
            <Link
              href="/cookie-policy"
              className="text-white underline underline-offset-2 hover:text-neutral-300 transition-colors font-medium"
            >
              Cookie Policy
            </Link>
            .
          </p>

          {/* Actions - Square, Border-none */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleDecline}
              className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer rounded-none hover:bg-neutral-800/60"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={handleAccept}
              className="px-4 py-1.5 text-xs font-medium bg-white text-neutral-950 hover:bg-neutral-200 transition-colors cursor-pointer shadow-md rounded-none"
            >
              Accept All
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

export default CookieConsent;
