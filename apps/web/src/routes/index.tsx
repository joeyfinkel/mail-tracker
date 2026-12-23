import { createFileRoute } from '@tanstack/react-router';

import { LandingClosing } from './-components/landing-closing';
import { LandingCompose } from './-components/landing-compose';
import { LandingFollowUps } from './-components/landing-follow-ups';
import { LandingHero } from './-components/landing-hero';
import { LandingTrust } from './-components/landing-trust';
import { landingSearchSchema } from './-utils/login-error';

// Link previews need absolute addresses.
const siteUrl = 'https://mailinkling.com';
const title = 'Inkling: know when your email gets opened';
const description = 'See when your emails are opened and who still owes a reply, across all your Gmail accounts.';

export const Route = createFileRoute('/')({
  validateSearch: landingSearchSchema,
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Inkling' },
      { property: 'og:url', content: `${siteUrl}/` },
      { property: 'og:image', content: `${siteUrl}/link-preview.png` },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content: 'An email marked as opened, rising out of an envelope, beside the words: Know when your email gets opened',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'theme-color', content: '#1d2466' },
    ],
  }),
  component: Home,
});

function Home() {
  const { error } = Route.useSearch();

  return (
    <div className="bg-white text-ink">
      <LandingHero error={error} />
      <main>
        <LandingCompose />
        <LandingFollowUps />
        <LandingTrust />
      </main>
      <LandingClosing />
    </div>
  );
}
