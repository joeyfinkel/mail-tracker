import { LogoMark } from '@inkling/ui/logo-mark';

export function LandingCompose() {
  return (
    <section className="bg-drop">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-16 pb-20 md:grid-cols-[1fr_1.2fr] md:pt-20 md:pb-28">
        <div>
          <h2 className="text-balance text-4xl leading-tight font-extrabold tracking-[-0.03em] sm:text-5xl">One click before you send</h2>
          <p className="mt-5 max-w-md text-lg text-ink/85">
            Inkling adds a single button to your Gmail drafts. Click it, and it fills with ink to show that this email is tracked. Leave it
            alone, and the email goes out as usual.
          </p>
        </div>

        <div aria-hidden="true" className="overflow-hidden rounded-2xl bg-white shadow-xl shadow-ink/20">
          <p className="bg-slate-100 px-5 py-3 text-sm font-bold">New message</p>
          <div className="space-y-3 px-5 pt-4 text-sm">
            <p className="border-b border-slate-200 pb-3 text-slate-600">Maya Chen</p>
            <p className="border-b border-slate-200 pb-3 font-semibold">The contract, ready to sign</p>
            <p className="pt-1 leading-relaxed text-slate-600">
              Hi Maya,
              <br />
              <br />
              Here is the final contract with the dates we agreed on. If everything looks right, could you sign it before the weekend?
            </p>
          </div>
          <div className="mt-8 flex items-center gap-3 px-5 pb-6">
            <span className="rounded-full bg-ink px-6 py-2.5 text-sm font-bold text-white">Send</span>
            <span className="grid size-12 place-items-center rounded-full bg-green-100 text-green-700 ring-4 ring-drop/40">
              <LogoMark className="size-7" isFilled />
            </span>
            <span className="text-sm font-semibold text-green-800">This email is tracked</span>
          </div>
        </div>
      </div>
    </section>
  );
}
