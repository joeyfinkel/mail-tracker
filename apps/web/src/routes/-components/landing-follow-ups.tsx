import { WaitingExample } from './waiting-example';

export function LandingFollowUps() {
  return (
    <section>
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <div className="max-w-2xl">
          <h2 className="text-balance text-4xl leading-tight font-extrabold tracking-[-0.03em] sm:text-5xl">
            See whose turn it is to reply
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            Connect your Gmail accounts and Inkling sorts the last 30 days into two lists. Newsletters and automatic emails stay out of the
            way.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <WaitingExample
            conversations={[
              { age: 'Today', person: 'Maya Chen', subject: 'One question about the dates' },
              { age: '2 days', person: 'Sam Okafor', subject: 'Photos from the workshop' },
              { age: '5 days', person: 'Lena Fischer', subject: 'Can you introduce us?' },
            ]}
            title="Waiting for your reply"
          />
          <WaitingExample
            conversations={[
              { age: '3 days', person: 'Theo Marsh', subject: 'Invoice for March' },
              { age: '6 days', person: 'Priya Nair', subject: 'Venue options for June' },
              { age: '9 days', person: 'Alex Romero', subject: 'Feedback on the draft' },
            ]}
            title="Waiting for their reply"
          />
        </div>
      </div>
    </section>
  );
}
