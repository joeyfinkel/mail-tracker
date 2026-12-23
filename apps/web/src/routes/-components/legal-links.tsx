import { Link } from '@tanstack/react-router';

const linkClassName = 'rounded-md px-3 py-2.5 text-white no-underline hover:underline';

/** Footer links for the dark parts of public pages. */
export function LegalLinks() {
  return (
    <nav aria-label="Legal" className="flex justify-center gap-2 text-sm font-semibold">
      <Link className={linkClassName} to="/privacy">
        Privacy policy
      </Link>
      <Link className={linkClassName} to="/terms">
        Terms of use
      </Link>
    </nav>
  );
}
