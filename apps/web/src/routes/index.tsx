import { Logo } from '@inkling/ui/logo';
import { createFileRoute } from '@tanstack/react-router';

import { appLabel } from '../app-label';
import { LandingActions } from './-components/landing-actions';
import { LoginError } from './-components/login-error';
import { landingSearchSchema } from './-utils/login-error';

export const Route = createFileRoute('/')({
  validateSearch: landingSearchSchema,
  component: Home,
});

function Home() {
  const { error } = Route.useSearch();

  return (
    <main className="grid min-h-screen place-items-center px-6 py-16">
      <section className="w-full max-w-md space-y-6 rounded-2xl border bg-card p-8 text-center shadow-sm">
        <div className="space-y-2">
          <Logo className="mx-auto mb-4 size-16" label={appLabel} />
          <h1 className="text-3xl font-semibold tracking-tight">Inkling</h1>
          <p className="text-muted-foreground">Track email follow-ups and engagement across your accounts.</p>
        </div>

        {error ? <LoginError reason={error} /> : null}

        <LandingActions />
      </section>
    </main>
  );
}
