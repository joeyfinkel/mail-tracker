import { buttonVariants } from '@inkling/ui/button';
import { cn } from '@inkling/ui/utils';
import { Link } from '@tanstack/react-router';
import { Settings } from 'lucide-react';

export function SettingsLink() {
  return (
    <Link
      aria-label="Settings"
      className={cn(
        buttonVariants({ size: 'icon', variant: 'ghost' }),
        'data-[status=active]:bg-accent data-[status=active]:text-accent-foreground',
      )}
      params={{ resource: 'settings' }}
      title="Settings"
      to="/dashboard/$resource"
    >
      <Settings aria-hidden="true" className="size-5" />
    </Link>
  );
}
