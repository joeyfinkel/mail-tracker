import { Link, createFileRoute } from '@tanstack/react-router';

import { LegalPage } from './-components/legal-page';
import { createPageMeta } from './-utils/page-meta';

export const Route = createFileRoute('/terms')({
  head: () => ({
    meta: createPageMeta({
      title: 'Terms of use | Inkling',
      description: 'The rules for using Inkling, including how to track email responsibly.',
      path: '/terms',
    }),
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage summary="The rules for using Inkling, in plain language." title="Terms of use" updated="December 23, 2026">
      <h2>Agreeing to these terms</h2>
      <p>
        These terms apply to the Inkling website, dashboard and browser extension. By using them, you agree to these terms. If you do not
        agree, please do not use Inkling. The <Link to="/privacy">privacy policy</Link> explains how information is handled.
      </p>

      <h2>Who can use Inkling</h2>
      <p>
        Inkling is currently a private service, and only its owner can sign in. You must be at least 16, and you may only connect email
        accounts that you own or have permission to use. Keep your Google account secure, because anyone who can use it may be able to open
        your dashboard.
      </p>

      <h2>Track email responsibly</h2>
      <p>
        Some places have laws about tracking email, and some require you to tell recipients or get their consent. You are responsible for
        following the laws that apply to you and the people you write to. Do not use Inkling to:
      </p>
      <ul>
        <li>send spam, scams or harmful software</li>
        <li>harass, stalk or secretly monitor anyone</li>
        <li>track people where the law does not allow it</li>
        <li>break into, overload or disrupt Inkling or another service</li>
      </ul>

      <h2>Opens and clicks are estimates</h2>
      <p>
        Email apps can hide opens, load images automatically or check links before anyone reads the message. Follow-up lists are based on
        guesses too. Do not treat anything in Inkling as proof that someone read an email, and do not rely on it for legal notices,
        deadlines or other important decisions.
      </p>

      <h2>Your information</h2>
      <p>
        Your email and the information you add stay yours. You let Inkling store and process them only to provide the service, as described
        in the privacy policy.
      </p>

      <h2>Other services</h2>
      <p>
        Inkling depends on Gmail and your browser, which have their own terms. It is not made or endorsed by Google, and it may stop working
        if those services change.
      </p>

      <h2>Changes and interruptions</h2>
      <p>
        Inkling may change, pause or end at any time, and access may be blocked for anyone who breaks these terms. You can stop using it
        whenever you like: disconnect your Gmail accounts in Settings, delete your trackers, remove the extension, and write to the address
        below to have the rest deleted.
      </p>

      <h2>No guarantees</h2>
      <p>
        Inkling is provided &quot;as is&quot; and &quot;as available&quot;. As far as the law allows, there are no warranties of any kind,
        including that it will be accurate, uninterrupted or suitable for a particular purpose.
      </p>

      <h2>Limits on responsibility</h2>
      <p>
        As far as the law allows, Inkling is not responsible for indirect losses, or for lost data, profits or business, that come from
        using it or being unable to use it. Nothing in these terms limits rights or responsibilities that the law does not allow to be
        limited.
      </p>

      <h2>Updates and contact</h2>
      <p>
        If these terms change, the new version will appear here with a new date. If you keep using Inkling after that, the new terms apply.
      </p>
      <p>
        Questions: <a href="mailto:privacy@mailinkling.com">privacy@mailinkling.com</a>.
      </p>
    </LegalPage>
  );
}
