import JSZip from 'jszip';

const readmeContent = `OpnixLabs Brand Assets Kit
==========================
Official brand assets, marks, and atmospheric imagery.

Included Assets:
1. Logos & Marks:
   - Primary Mark (Dark Mode) — logos/opnixlabs-logo-dark-mode.webp
   - Primary Mark (Light Mode) — logos/opnixlabs-logo-light-mode.webp
   - Electric Blue Mark — logos/opnixlabs-logo-blue.webp
   - App Icon / Container — logos/opnixlabs-app-icon.webp

2. Atmosphere & Imagery:
   - Aurora Gradient Mesh — atmosphere-and-imagery/aurora-gradient-mesh.webp
   - Midnight Cloudscape Texture — atmosphere-and-imagery/midnight-cloudscape.webp

Brand Guidelines: https://opnixlabs.com/brand
© ${new Date().getFullYear()} OpnixLabs. All rights reserved.
`;

/**
 * Downloads a complete ZIP file containing all 4 brand logos and Atmosphere & Imagery assets.
 */
export async function downloadBrandAssetsZip(): Promise<void> {
  const zip = new JSZip();

  // Root Readme
  zip.file('README.txt', readmeContent);

  // Images to bundle
  const assetFiles = [
    { url: '/logo/opnixlabs-logo-light.webp', path: 'logos/opnixlabs-logo-dark-mode.webp' },
    { url: '/logo/opnixlabs-logo-dark.webp', path: 'logos/opnixlabs-logo-light-mode.webp' },
    { url: '/logo/logo-blue.webp', path: 'logos/opnixlabs-logo-blue.webp' },
    { url: '/logo/logo-with-bg.webp', path: 'logos/opnixlabs-app-icon.webp' },
    { url: '/home/faq/image1.webp', path: 'atmosphere-and-imagery/aurora-gradient-mesh.webp' },
    { url: '/home/cta/image.webp', path: 'atmosphere-and-imagery/midnight-cloudscape.webp' },
  ];

  // Fetch binary blobs in parallel
  await Promise.all(
    assetFiles.map(async ({ url, path }) => {
      try {
        const response = await fetch(url);
        if (response.ok) {
          const blob = await response.blob();
          zip.file(path, blob);
        }
      } catch (err) {
        console.error(`Failed to fetch brand asset [${url}]:`, err);
      }
    }),
  );

  // Generate ZIP
  const content = await zip.generateAsync({ type: 'blob' });
  const downloadUrl = URL.createObjectURL(content);

  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = 'opnixlabs-brand-assets.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(downloadUrl);
}
