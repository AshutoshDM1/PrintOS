import { siteConfig } from '../site.config';

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: siteConfig.name,
  alternateName: siteConfig.shortName,
  url: siteConfig.url,
  logo: `${siteConfig.url}${siteConfig.ogImage}`,
  description: siteConfig.description,
  sameAs: [
    'https://twitter.com/opnixlabs',
    'https://linkedin.com/company/opnixlabs',
    'https://github.com/OpnixLabs',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    email: siteConfig.social.email,
    contactType: 'customer service',
    availableLanguage: ['English'],
  },
};

export const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  publisher: {
    '@type': 'Organization',
    name: siteConfig.name,
    logo: {
      '@type': 'ImageObject',
      url: `${siteConfig.url}${siteConfig.ogImage}`,
    },
  },
};
