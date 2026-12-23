const promises = [
  {
    title: 'It can look, not touch',
    text: 'Access to Gmail is read-only. Inkling cannot send, change or delete your email.',
  },
  {
    title: 'It keeps very little',
    text: 'Addresses, subjects, dates and the short previews Gmail shows in your inbox. Never full messages or attachments.',
  },
  {
    title: 'It admits what it cannot know',
    text: 'Some mail apps hide opens, and security scanners fake them. Inkling marks the opens it does not count, and says why.',
  },
];

export function LandingTrust() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 md:pb-28">
      <h2 className="max-w-2xl text-balance text-4xl leading-tight font-extrabold tracking-[-0.03em] sm:text-5xl">
        Your inbox stays your business
      </h2>
      <dl className="mt-12 grid gap-10 md:grid-cols-3">
        {promises.map(({ text, title }) => (
          <div key={title}>
            <dt className="text-xl font-bold tracking-tight">{title}</dt>
            <dd className="mt-3 text-slate-600">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
