import { createFileRoute } from '@tanstack/react-router';

import { LegalPage } from './-components/legal-page';
import { createPageMeta } from './-utils/page-meta';

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: createPageMeta({
      title: 'Privacy policy | Inkling',
      description: 'What Inkling collects from Gmail and tracked emails, why, and how to delete it.',
      path: '/privacy',
    }),
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage
      summary="What Inkling collects, what it leaves alone, and how to have it deleted."
      title="Privacy policy"
      updated="December 23, 2026"
    >
      <h2>The short version</h2>
      <ul>
        <li>Inkling can read your Gmail, but it cannot send, change or delete anything in it.</li>
        <li>It never stores full messages or attachments.</li>
        <li>It does not sell data, show ads or use your email to train AI.</li>
        <li>Disconnecting a Gmail account deletes everything imported from it.</li>
      </ul>
      <p>
        Inkling is currently a private service, and only its owner can sign in. This policy covers that owner, people who receive tracked
        emails, and visitors to this website.
      </p>

      <h2>What Inkling collects</h2>

      <h3>When you sign in</h3>
      <p>Your name, email address and account ID from Google. Inkling never sees your Google password.</p>

      <h3>When you connect a Gmail account</h3>
      <p>Inkling imports the last 90 days of email and then keeps up with new messages. For each message, it stores:</p>
      <ul>
        <li>the sender&apos;s name and address, and the addresses in the To field</li>
        <li>the subject, the date and the short preview that Gmail creates</li>
        <li>Gmail&apos;s IDs for the message and its conversation</li>
        <li>whether you sent or received it, and whether it looks automatic or expects a reply</li>
      </ul>
      <p>
        To work out that last part, Inkling also reads the Cc field, Gmail&apos;s labels and a few technical details, but does not store
        them. Drafts, spam and deleted messages are left out. Inkling also stores the conversations you dismiss, and an encrypted key that
        lets it keep reading that account.
      </p>

      <h3>When you track an email</h3>
      <p>
        The browser extension reads the recipients, subject and links of a draft, and which Gmail account it is sent from, only when you
        click its button. For a reply, it also reads Gmail&apos;s ID for the conversation. Inkling stores those and the time. It then adds
        an invisible image to the email, and makes its links pass through Inkling on the way to their pages. Links that show their own
        address, and links in quoted messages, are left alone and not stored.
      </p>

      <h3>When you open a conversation in Gmail</h3>
      <p>
        While the extension is connected, it sends Inkling the conversation&apos;s ID and which Gmail account you are using, to show whether
        your email was opened and who owes a reply. It does not read the messages, and Inkling does not store which conversations you open.
      </p>

      <h3>When a tracked email is opened or a tracked link is clicked</h3>
      <p>
        Inkling stores the time, which email or link it was, a broad type of device such as &quot;mobile&quot; or &quot;desktop&quot;, and
        whether the visit was counted. It checks the browser&apos;s description of itself, the page the request came from and whether it was
        you, but does not add those details to the tracking record. Inkling does not store the IP address or location there either.
      </p>

      <h3>When you visit this website</h3>
      <p>
        Inkling uses two cookies for signing in: one lasts up to 10 minutes while you sign in, and one keeps you signed in for up to 30
        days. A third remembers for up to a year whether you collapsed the dashboard&apos;s sidebar. There are no advertising or analytics
        cookies. The extension keeps your email address and a sign-in key in your browser until you disconnect it.
      </p>
      <p>
        Like most websites, Inkling keeps short-term technical logs of requests, including those for tracked emails. These can include an IP
        address and browser details. They are used to fix problems and prevent abuse, and are deleted within 7 days.
      </p>

      <h2 id="recipients">If you received a tracked email</h2>
      <p>
        The person who sent it can see roughly when it was opened. Your email address and the subject are stored because the sender added
        them. An open is only an estimate: some apps load images without anyone reading the message.
      </p>
      <p>
        To avoid open tracking, turn off automatic images in your email app. To ask what Inkling holds about you, or to have it deleted,
        write to <a href="mailto:privacy@mailinkling.com">privacy@mailinkling.com</a>.
      </p>

      <h2>How Inkling uses this information</h2>
      <p>
        Only to provide its features: showing opens and clicks, listing conversations that are waiting for a reply, keeping you signed in,
        and keeping the service safe and working.
      </p>
      <p>
        Inkling&apos;s use and transfer of information received from Google APIs to any other app will adhere to the{' '}
        <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including the
        Limited Use requirements. Nobody reads your Gmail data unless you give permission for specific messages, it is needed for security,
        or the law requires it.
      </p>

      <h2>Who else handles it</h2>
      <ul>
        <li>
          <strong>Cloudflare</strong> hosts the website, database and logs.
        </li>
        <li>
          <strong>Google</strong> handles sign-in and provides the Gmail data you choose to connect.
        </li>
      </ul>
      <p>
        Inkling shares information with nobody else, unless the law requires it. These companies may process information in countries other
        than yours.
      </p>

      <h2>How long it is kept</h2>
      <ul>
        <li>
          <strong>Gmail data</strong> stays until you disconnect the account in Settings. Messages you delete in Gmail are also removed from
          Inkling the next time it syncs.
        </li>
        <li>
          <strong>Tracked emails and their activity</strong> stay until you delete them on the Trackers page. Only the addresses its links
          lead to are kept after that, so links in emails you already sent do not break.
        </li>
        <li>
          <strong>Your account</strong> stays until you ask for it to be deleted.
        </li>
        <li>
          <strong>Database backups</strong> can hold deleted information for up to 30 more days.
        </li>
      </ul>
      <p>
        You can also end Inkling&apos;s access from your <a href="https://myaccount.google.com/permissions">Google account</a>. That stops
        new imports, but to delete what was already imported, disconnect the account in Inkling too.
      </p>

      <h2>How it is protected</h2>
      <p>
        Sign-in and Gmail data travel over encrypted connections. The keys that give access to Gmail are encrypted before they are stored,
        and sign-in keys are stored on the server only in a scrambled form. No service can promise perfect security.
      </p>

      <h2>Your choices</h2>
      <p>
        You can ask to see, correct, export or delete information about you, or object to how it is used. Depending on where you live, these
        may be legal rights, and you may also be able to complain to your local data protection authority. Inkling may need to confirm that
        an address is yours before acting.
      </p>
      <p>Inkling is not meant for anyone under 16.</p>

      <h2>Changes and contact</h2>
      <p>
        If this policy changes, the new version will appear here with a new date. If the way Inkling uses Gmail data changes, you will be
        asked to agree first.
      </p>
      <p>
        Questions or requests: <a href="mailto:privacy@mailinkling.com">privacy@mailinkling.com</a>.
      </p>
    </LegalPage>
  );
}
