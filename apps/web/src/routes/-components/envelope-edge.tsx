import { cn } from '@inkling/ui/utils';

/** The open envelope from the logo, stretched across the page in the current text color. */
export function EnvelopeEdge({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn('block h-[clamp(5rem,15vw,13rem)] w-full fill-current', className)}
      preserveAspectRatio="none"
      viewBox="0 0 100 100"
    >
      <path d="M0 0 50 72 100 0V100H0Z" />
    </svg>
  );
}
