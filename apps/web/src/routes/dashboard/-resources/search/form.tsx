import { Button } from '@inkling/ui/button';
import { useNavigate } from '@tanstack/react-router';
import { Search } from 'lucide-react';

import { useCriteria } from '../../-utils/use-criteria';

// iPhones zoom the page in on fields with text smaller than 16px.
const fieldClassName =
  'h-10 w-full min-w-0 appearance-none rounded-md border bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm';

function readField(form: FormData, name: string) {
  return String(form.get(name) ?? '').trim() || undefined;
}

/** Writes the search to the URL, so results can be bookmarked and the back button returns to the previous search. */
export function SearchForm() {
  const navigate = useNavigate();
  const { after, before, q } = useCriteria();

  function search(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    void navigate({
      params: { resource: 'search' },
      search: (previous) => ({
        account: previous.account,
        after: readField(form, 'after'),
        before: readField(form, 'before'),
        q: readField(form, 'q'),
      }),
      to: '/dashboard/$resource',
    });
  }

  return (
    // The key fills the fields again when the URL changes, for example with the back button.
    <form
      className="grid grid-cols-2 items-end gap-3 rounded-xl border bg-background p-4 md:gap-4 md:p-5 lg:grid-cols-[minmax(0,1fr)_10rem_10rem_auto]"
      key={[q, after, before].join('/')}
      onSubmit={search}
      role="search"
    >
      <label className="grid gap-1.5 text-sm font-medium col-span-2 lg:col-span-1">
        Person or subject
        <input className={fieldClassName} defaultValue={q} maxLength={200} name="q" placeholder="maya contract" type="search" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        From
        <input className={fieldClassName} defaultValue={after} name="after" type="date" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Until
        <input className={fieldClassName} defaultValue={before} name="before" type="date" />
      </label>
      <Button className="col-span-2 h-10! lg:col-span-1" type="submit">
        <Search aria-hidden="true" />
        Search
      </Button>
    </form>
  );
}
