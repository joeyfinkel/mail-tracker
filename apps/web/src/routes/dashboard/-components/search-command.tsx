import { CommandDialogContent } from '@inkling/ui/command';
import { Dialog, DialogShortcut, DialogTrigger } from '@ui-sdk/react/dialog';
import { Search } from 'lucide-react';
import { useState } from 'react';

import { SearchCommandMenu } from './search-command-menu';

/** The header's search button. Command+K, or Ctrl+K outside macOS, opens it from anywhere in the dashboard. */
export function SearchCommand() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog onOpenChange={(open) => setIsOpen(open)} open={isOpen}>
      <DialogTrigger
        aria-label="Search mail"
        className="ml-auto flex size-9 items-center justify-center gap-2 rounded-md border-0 border-border bg-transparent px-0 text-sm font-normal text-muted-foreground transition-colors hover:bg-accent md:w-64 md:justify-start md:border md:px-3"
        shortcut="mod+k"
      >
        <Search aria-hidden="true" className="size-5 md:size-4" />
        <span className="hidden md:inline">Search mail</span>
        <DialogShortcut className="ml-auto hidden rounded border border-border bg-muted px-1.5 py-0.5 text-xs font-medium md:inline" />
      </DialogTrigger>
      <CommandDialogContent title="Search mail">
        <SearchCommandMenu onClose={() => setIsOpen(false)} />
      </CommandDialogContent>
    </Dialog>
  );
}
