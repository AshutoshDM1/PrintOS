const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
if (!siteUrl) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_SITE_URL');
}

export const siteConfig = {
  name: 'Print OS',
  shortName: 'Print OS',
  description:
    'Print OS is a modern custom printing e-commerce platform for die-cut stickers, packaging labels, race bibs, MTB boards, rubber stamps, trophies, and laser-cut work.',
  ogDescription:
    'Custom stickers, labels, race numbers, MTB boards, stamps, trophies, and laser-cut work — designed, proofed, and printed to order.',
  url: siteUrl,
  ogImage: '/og-image.webp',
  keywords: [
    'Print OS',
    'Custom Stickers',
    'Die-Cut Stickers',
    'Packaging Labels',
    'Race Numbers',
    'Marathon Bibs',
    'MTB Number Boards',
    'Rubber Stamps',
    'Custom Trophies',
    'Laser-Cut Signage',
    'Web to Print',
  ],
  authors: [{ name: 'Print OS', url: siteUrl }],
  creator: 'Print OS',
  publisher: 'Print OS',
  social: {
    twitter: '@printos',
    email: 'hello@printos.com',
    cal: '',
    whatsapp: '',
    phone: '',
  },
  bookingUrl: '',
} as const;
