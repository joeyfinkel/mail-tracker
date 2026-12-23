import { Link } from '@tanstack/react-router';
import { Search } from 'lucide-react';

export function SearchLink() {
  return (
    <Link
      className="ml-auto flex size-9 items-center justify-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:bg-accent md:w-56 md:justify-start md:border md:px-3"
      params={{ resource: 'search' }}
      to="/dashboard/$resource"
    >
      <Search aria-hidden="true" className="size-5 md:size-4" />
      <span className="sr-only md:not-sr-only">Search mail</span>
    </Link>
  );
}
