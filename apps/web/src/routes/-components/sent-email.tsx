import { cn } from '@inkling/ui/utils';

import { InkDrop } from './ink-drop';

type SentEmailProps = {
  className?: string;
  isOpened?: boolean;
  preview: string;
  recipient: string;
  status: string;
  subject: string;
};

export function SentEmail({ className, isOpened = false, preview, recipient, status, subject }: SentEmailProps) {
  return (
    <article
      className={cn(
        'absolute h-[26rem] w-[min(21rem,calc(100vw-2.5rem))] rounded-2xl bg-white p-6 pt-12 text-left text-ink shadow-2xl shadow-ink-deep',
        className,
      )}
    >
      <p
        className={cn(
          'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold',
          isOpened ? 'bg-drop/25 text-ink' : 'bg-slate-100 text-slate-600',
        )}
      >
        {isOpened ? <InkDrop className="h-4 text-drop-bright" /> : null}
        {status}
      </p>
      <p className="mt-4 text-sm text-slate-600">To {recipient}</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight">{subject}</h2>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-slate-600">{preview}</p>
    </article>
  );
}
