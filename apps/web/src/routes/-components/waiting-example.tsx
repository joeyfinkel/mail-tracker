type WaitingExampleProps = {
  conversations: Array<{ age: string; person: string; subject: string }>;
  title: string;
};

export function WaitingExample({ conversations, title }: WaitingExampleProps) {
  return (
    <div className="rounded-2xl bg-drop/20 p-6 sm:p-8">
      <h3 className="text-xl font-bold tracking-tight">{title}</h3>
      <ul className="mt-4 divide-y divide-ink/15">
        {conversations.map(({ age, person, subject }) => (
          <li className="flex items-baseline justify-between gap-4 py-4" key={subject}>
            <div className="min-w-0">
              <p className="font-semibold">{person}</p>
              <p className="truncate text-sm text-slate-600">{subject}</p>
            </div>
            <p className="shrink-0 text-sm text-slate-600">{age}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
