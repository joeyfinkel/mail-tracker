// shadcn/ui's command, built on ui-sdk parts instead of Radix and cmdk. Add its other parts here when they are needed.
import {
  Command as CommandPrimitive,
  CommandGroup as CommandGroupPrimitive,
  CommandGroupLabel as CommandGroupLabelPrimitive,
  CommandInput as CommandInputPrimitive,
  CommandItem as CommandItemPrimitive,
  CommandList as CommandListPrimitive,
  CommandStatus as CommandStatusPrimitive,
} from '@ui-sdk/react/command';
import { DialogBackdrop, DialogContent, DialogTitle } from '@ui-sdk/react/dialog';
import { Search } from 'lucide-react';

import { cn } from './utils';

/** Goes inside ui-sdk's `Dialog`, next to the trigger that opens it. Stays near the top, so it does not jump as results change. */
export function CommandDialogContent({ children, title }: { children?: React.ReactNode; title: string }) {
  return (
    <>
      <DialogBackdrop className="bg-ink-deep/50" />
      <DialogContent
        className="mt-[8dvh] mb-auto max-h-[84dvh] w-[calc(100%-1.5rem)] max-w-xl gap-0 overflow-hidden rounded-xl border-border bg-popover p-0"
        // Opening by touch focuses the dialog itself. Someone who taps search wants to type, so pass it on to the field.
        onFocus={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.querySelector<HTMLInputElement>('[data-slot=command-input]')?.focus();
          }
        }}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {children}
      </DialogContent>
    </>
  );
}

export function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      className={cn(
        'flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-none border-0 bg-popover text-popover-foreground',
        className,
      )}
      {...props}
    />
  );
}

/** Uses 16px text on phones, because iPhones zoom the page in on fields with smaller text. */
export function CommandInput({ className, ...props }: React.ComponentProps<typeof CommandInputPrimitive>) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
      <Search aria-hidden="true" className="size-4 shrink-0 opacity-60" />
      <CommandInputPrimitive
        className={cn(
          'h-full w-full bg-transparent text-base text-popover-foreground outline-none placeholder:text-muted-foreground md:text-sm',
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function CommandList({ className, ...props }: React.ComponentProps<typeof CommandListPrimitive>) {
  return <CommandListPrimitive className={cn('max-h-96 min-h-0 scroll-py-1 overflow-y-auto p-1', className)} {...props} />;
}

export function CommandStatus({ className, ...props }: React.ComponentProps<typeof CommandStatusPrimitive>) {
  return <CommandStatusPrimitive className={cn('px-4 text-sm text-muted-foreground not-empty:py-3', className)} {...props} />;
}

export function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandGroupPrimitive>) {
  return <CommandGroupPrimitive className={cn('p-1', className)} {...props} />;
}

export function CommandGroupLabel({ className, ...props }: React.ComponentProps<typeof CommandGroupLabelPrimitive>) {
  return <CommandGroupLabelPrimitive className={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', className)} {...props} />;
}

/** Pass a link to `render` to navigate. */
export function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandItemPrimitive>) {
  return (
    <CommandItemPrimitive
      className={cn(
        'flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground md:min-h-9 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}
