export interface PageMetaProps {
  /** Page title displayed in the browser tab. */
  title: string;
  /** Optional site suffix appended as `title | siteName`. Pass `null` to omit. */
  siteName?: string | null;
  /** Meta description for search engines and page previews. */
  description?: string;
  /** Canonical URL for the current route. */
  canonical?: string;
  /** Prevents search engines from indexing and following links on this route. */
  noIndex?: boolean;
  /** Optional OpenGraph image URL. */
  ogImage?: string;
}

/**
 * Renders document head metadata using React 19 native tag hoisting.
 * Mount at most one instance per active route to avoid duplicate `<title>` tags.
 */
export function PageMeta({
  title,
  siteName = 'OpnixLabs',
  description,
  canonical,
  noIndex = false,
  ogImage,
}: PageMetaProps) {
  const fullTitle = siteName ? `${title} | ${siteName}` : title;

  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      {canonical && <link rel="canonical" href={canonical} />}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
    </>
  );
}
