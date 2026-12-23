import { Button } from '@mail-tracker/ui/button';
import { useSuspenseQuery } from '@tanstack/react-query';

import { sessionQuery } from '../../../queries/session';

export function AccountMenu() {
  const { data: session } = useSuspenseQuery(sessionQuery);

  if (!session) {
    return null;
  }

  return (
    <>
      <div>
        {session.name ? <p className="text-sm font-medium">{session.name}</p> : null}
        <p className="text-xs text-muted-foreground">{session.email}</p>
      </div>
      <form action="/api/auth/logout" method="post">
        <Button type="submit" size="sm" variant="outline">
          Sign out
        </Button>
      </form>
    </>
  );
}
