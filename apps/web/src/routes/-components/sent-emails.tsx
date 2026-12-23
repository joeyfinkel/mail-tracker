import { InkDrop } from './ink-drop';
import { SentEmail } from './sent-email';

const ripples = ['size-[26rem] bg-white/[0.05]', 'size-[44rem] bg-white/[0.04]', 'size-[66rem] bg-white/[0.03]'];

/** Example emails rising out of the envelope at the bottom of the hero. */
export function SentEmails() {
  return (
    <div className="relative mx-auto mt-14 h-[25rem] max-w-5xl sm:mt-16 sm:h-[29rem]">
      {ripples.map((ripple) => (
        <div className={`absolute top-32 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${ripple}`} key={ripple} />
      ))}
      <SentEmail
        className="top-20 left-1/2 hidden -translate-x-[147%] -rotate-6 md:block"
        preview="Hi Theo, the invoice for the March workshop is attached. Let me know if you need a purchase order number on it."
        recipient="Theo Marsh"
        status="Not opened yet"
        subject="Invoice for March"
      />
      <SentEmail
        className="top-20 left-1/2 hidden translate-x-[47%] rotate-6 md:block"
        isOpened
        preview="Would Friday at seven work for everyone? I can book the table by the window if I hear back by Wednesday."
        recipient="Priya Nair"
        status="Opened yesterday"
        subject="Dinner on Friday?"
      />
      <SentEmail
        className="top-6 left-1/2 -translate-x-1/2"
        isOpened
        preview="Hi Maya, here is the final contract with the dates we agreed on. If everything looks right, could you sign it before the weekend?"
        recipient="Maya Chen"
        status="Opened 4 minutes ago"
        subject="The contract, ready to sign"
      />
      <InkDrop className="absolute top-0 left-1/2 z-10 h-16 -translate-x-1/2 -translate-y-1/3 text-drop drop-shadow-lg" />
    </div>
  );
}
