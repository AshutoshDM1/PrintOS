'use client';

import React, { useState } from 'react';
import { Type, Sparkles } from 'lucide-react';

export function BrandTypography() {
  const [sampleText, setSampleText] = useState(
    'We engineer high-performance web applications, AI workflows, and modern cloud architecture.',
  );

  const fonts = [
    {
      id: 'remark',
      name: 'LT Remark',
      role: 'Display & Wordmarks',
      cssClass: 'font-remark',
      cssVar: '--font-remark',
      usage: 'Logotypes, hero numbers, and primary lockups.',
      sampleStyle: 'font-remark text-2xl sm:text-3xl text-white font-normal',
    },
    {
      id: 'serif',
      name: 'Instrument Serif',
      role: 'Editorial Serif',
      cssClass: 'font-serif italic',
      cssVar: '--font-serif',
      usage: 'Eyebrows, badges, and italic accents.',
      sampleStyle: 'font-serif italic text-2xl sm:text-3xl text-neutral-200 font-normal',
    },
    {
      id: 'montserrat',
      name: 'Montserrat',
      role: 'Primary Sans',
      cssClass: 'font-montserrat',
      cssVar: '--font-montserrat',
      usage: 'Body copy, navigation links, and UI elements.',
      sampleStyle: 'font-montserrat text-lg sm:text-xl text-neutral-200 font-medium',
    },
    {
      id: 'geist-mono',
      name: 'Geist Mono',
      role: 'Technical Monospace',
      cssClass: 'font-geist-mono',
      cssVar: '--font-geist-mono',
      usage: 'Code blocks, schema types, and metadata tags.',
      sampleStyle: 'font-geist-mono text-base sm:text-lg text-neutral-300 font-mono',
    },
  ];

  return (
    <section id="typography" className="flex flex-col gap-6 scroll-mt-28">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b border-neutral-800/80 pb-4">
        <div>
          <h3 className="text-xl font-semibold text-white tracking-tight">Typography</h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Core type system for editorial titles, interfaces, and code.
          </p>
        </div>
        <span className="text-xs font-mono text-neutral-500 font-medium">03</span>
      </div>

      {/* Interactive Type Tester */}
      <div className="p-4 sm:p-5 rounded-xl bg-neutral-900/60 border border-neutral-800/80 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-white">
            <Type className="size-3.5 text-neutral-400" />
            <span>Interactive Type Tester</span>
          </div>
          <span className="text-[10px] text-neutral-400 font-mono">TYPE LIVE BELOW</span>
        </div>
        <input
          type="text"
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          placeholder="Type something to preview..."
          className="w-full bg-neutral-950 px-3.5 py-2 rounded-lg border text-xs sm:text-sm text-white focus:outline-hidden focus:border-neutral-600 transition-colors"
        />
      </div>

      {/* Font Cards */}
      <div className="flex flex-col gap-5">
        {fonts.map((font) => (
          <div
            key={font.id}
            className="flex flex-col rounded-xl border border-neutral-800/80 bg-neutral-950 overflow-hidden"
          >
            {/* Top metadata row */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-neutral-800/80 bg-neutral-900/60 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-white tracking-tight">{font.name}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-neutral-800 text-neutral-300">
                  {font.cssClass}
                </span>
              </div>
              <span className="text-[11px] text-neutral-400 font-mono">{font.cssVar}</span>
            </div>

            {/* Live Typography Preview Canvas */}
            <div className="p-5 sm:p-6 flex flex-col gap-4">
              <p className={font.sampleStyle}>{sampleText}</p>

              {/* Glyphs Sample */}
              <div className="pt-2 border-t border-neutral-900 flex flex-col gap-1 text-neutral-400">
                <p className={`text-xs ${font.cssClass} tracking-widest`}>
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ
                </p>
                <p className={`text-xs ${font.cssClass} tracking-widest`}>
                  abcdefghijklmnopqrstuvwxyz 0123456789 (!@#$%^&*?)
                </p>
              </div>
            </div>

            {/* Purpose / Role description */}
            <div className="px-5 py-3 border-t border-neutral-800/80 bg-neutral-950/80 text-xs text-neutral-400">
              <strong className="text-neutral-300 font-medium">{font.role}:</strong> {font.usage}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default BrandTypography;
