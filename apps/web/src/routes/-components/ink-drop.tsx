import { cn } from '@inkling/ui/utils';

export function InkDrop({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn('fill-current', className)} viewBox="21 7 22 31">
      <path d="M32 8C35 13.4 42.2 19.4 42.2 26.6A10.2 10.2 0 0 1 21.8 26.6C21.8 19.4 29 13.4 32 8Z" />
    </svg>
  );
}
