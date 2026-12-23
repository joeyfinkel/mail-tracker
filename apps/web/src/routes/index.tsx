import { createFileRoute } from '@tanstack/react-router';

import { LandingClosing } from './-components/landing-closing';
import { LandingCompose } from './-components/landing-compose';
import { LandingFollowUps } from './-components/landing-follow-ups';
import { LandingHero } from './-components/landing-hero';
import { LandingTrust } from './-components/landing-trust';
import { landingSearchSchema } from './-utils/login-error';
import { createPageMeta } from './-utils/page-meta';

export const Route = createFileRoute('/')({
  validateSearch: landingSearchSchema,
  head: () => ({
    meta: createPageMeta({
      title: 'Inkling: know when your email gets opened',
      description: 'See when your emails are opened and who still owes a reply, across all your Gmail accounts.',
      path: '/',
    }),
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
