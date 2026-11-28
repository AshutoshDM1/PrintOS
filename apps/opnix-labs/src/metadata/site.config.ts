const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
if (!siteUrl) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_SITE_URL');
}

export const siteConfig = {
  name: 'OpnixLabs',
  shortName: 'OpnixLabs',
  description:
    'OpnixLabs is a digital engineering studio crafting high-performance web applications, scalable cloud solutions, and modern digital experiences.',
  ogDescription:
    'Digital engineering studio building high-performance web applications and cloud solutions.',
  url: siteUrl,
  ogImage: '/og-image.webp',
  keywords: [
    'OpnixLabs',
    'Software Development',
    'Web Development',
    'Full Stack Engineering',
    'Next.js',
    'React',
    'Cloud Architecture',
    'UI/UX Design',
    'Digital Studio',
  ],
  authors: [{ name: 'OpnixLabs Team', url: siteUrl }],
  creator: 'OpnixLabs',
  publisher: 'OpnixLabs',
  social: {
    twitter: '@opnixlabs',
    email: 'shivam@opnixlabs.com',
    cal: 'https://cal.com/opnixlabs',
    whatsapp: 'https://wa.me/919220103099',
    phone: '+919220103099',
  },
  bookingUrl: 'https://cal.com/opnixlabs',
} as const;
