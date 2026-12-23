import { ExternalLink } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '@inkling/ui/button';
import { Logo } from '@inkling/ui/logo';
import { cn } from '@inkling/ui/utils';
import { appLabel } from '@/src/lib/app-origin';
import { sendExtensionRequest } from '@/src/lib/runtime';
import { extensionSessionQuery } from '@/src/queries/session';

type ExtensionPanelProps = {
  compact?: boolean;
};

function ExtensionPanel({ compact = false }: ExtensionPanelProps) {
  const queryClient = useQueryClient();
  const { data: session, isPending } = useQuery(extensionSessionQuery);
  const connection = useMutation({
    mutationFn: async (type: 'connect' | 'disconnect') => {
      const response = await sendExtensionRequest({ type });

      if (!response.ok) {
        throw new Error(response.error);
      }
    },
    onSuccess: () => queryClient.invalidateQueries(extensionSessionQuery),
  });

  function openDashboard() {
    void sendExtensionRequest({ type: 'open-dashboard' });
  }

  return (
    <main className={cn('panel', compact && 'panel--compact')}>
      <header className="panel__header">
        <Logo className="panel__logo" label={appLabel} />
        <div>
          <strong>Inkling</strong>
          <p>{session?.accountEmail ?? 'Not connected'}</p>
        </div>
      </header>

      <section className="panel__content" aria-live="polite">
        <span className="status-dot" data-connected={Boolean(session)} />
        <div>
          <strong>{isPending ? 'Checking connection…' : session ? 'Connected' : 'Connect your account'}</strong>
          <p>{session ? 'Open Gmail to add trackers and see conversation context.' : 'Sign in with Google to activate the extension.'}</p>
        </div>
      </section>

      {connection.error ? <p role="alert">{connection.error.message}</p> : null}

      {session ? (
        <>
          <Button onClick={openDashboard}>
            Open dashboard
            <ExternalLink size={15} />
          </Button>
          <Button disabled={connection.isPending} onClick={() => connection.mutate('disconnect')} variant="outline">
            Disconnect
          </Button>
        </>
      ) : (
        <Button disabled={isPending || connection.isPending} onClick={() => connection.mutate('connect')}>
          {connection.isPending ? 'Connecting…' : 'Continue with Google'}
        </Button>
      )}
    </main>
  );
}

export { ExtensionPanel };
