// Link previews need absolute addresses.
const SITE_URL = 'https://mailinkling.com';

type PageMeta = { description: string; path: string; title: string };

/** The title, description and link preview of a public page. */
export function createPageMeta({ description, path, title }: PageMeta) {
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Inkling' },
    { property: 'og:url', content: `${SITE_URL}${path}` },
    { property: 'og:image', content: `${SITE_URL}/link-preview.png` },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    {
      property: 'og:image:alt',
      content: 'An email marked as opened, rising out of an envelope, beside the words: Know when your email gets opened',
    },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'theme-color', content: '#1d2466' },
  ];
}
