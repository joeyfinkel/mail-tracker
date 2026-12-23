import { createFileRoute } from '@tanstack/react-router';

import { LandingClosing } from './-components/landing-closing';
import { LandingCompose } from './-components/landing-compose';
import { LandingFollowUps } from './-components/landing-follow-ups';
import { LandingHero } from './-components/landing-hero';
import { LandingTrust } from './-components/landing-trust';
import { landingSearchSchema } from './-utils/login-error';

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
