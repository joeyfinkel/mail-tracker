# Publish the extension

Inkling only lets its owner sign in, so neither version belongs in a public store listing: Chrome gets a private item, and Firefox gets a signed file. Both still go through the stores, because browsers only keep signed extensions installed.

## Package

1. Raise `version` in `package.json`. Stores refuse a version they have seen before.
2. Run `pnpm zip`. It builds for `https://mailinkling.com` and writes to `.output/`:
   - `inkling-<version>-chrome.zip`
   - `inkling-<version>-firefox.zip`
   - `inkling-<version>-sources.zip`, which Mozilla asks for because the code is bundled

## Chrome

1. Register in the [developer dashboard](https://chrome.google.com/webstore/devconsole). There is a one-time fee. Use `privacy@mailinkling.com` as the contact email.
2. Upload the Chrome zip as a new item, and fill in the tabs from [Store answers](#store-answers).
3. Under **Distribution**, choose **Private** and add the Gmail address you use in Chrome as a trusted tester.
4. Copy the item's ID and [allow it to connect](#allow-it-to-connect).
5. Submit it for review.

The store needs at least one 1280 × 800 screenshot. Use a Gmail draft with invented recipients, never a real inbox.

## Firefox and Zen

1. Sign in to the [Add-on Developer Hub](https://addons.mozilla.org/developers/) and submit a new add-on.
2. Choose **On your own**, not a listing on the site.
3. Upload the Firefox zip. When asked about source code, upload the sources zip and paste the [note for reviewers](#note-for-mozillas-reviewers).
4. Download the signed `.xpi` file and open it in Firefox or Zen.

A self-distributed add-on does not update itself. Install each new version the same way.

## Allow it to connect

The web app only gives sessions to extensions in `EXTENSION_REDIRECT_ORIGINS`, a list separated by commas:

- Chrome: `https://<item ID>.chromiumapp.org`
- Firefox: `https://815b32d8e513b9f84d3c6f68960b3c3cad3185d3.extensions.allizom.org`. It comes from the add-on ID in `wxt.config.ts`, so it never changes.

From `apps/web`, run `npx wrangler secret put EXTENSION_REDIRECT_ORIGINS`. This replaces the whole list, so include the origins already in use.

## Store answers

**Single purpose:** Track emails sent from Gmail, and show their activity inside Gmail.

**Description**

> Inkling shows whether the emails you send from Gmail were opened, and which links were clicked.
>
> - Choose which emails to track with a button beside Send. Nothing is tracked until you click it.
> - See opens and who owes a reply above the conversation in Gmail.
> - Open the full history in your Inkling dashboard.
>
> Inkling is a private service. You need an Inkling account to use this extension.

**Category:** Communication

**Privacy policy:** `https://mailinkling.com/privacy`

**Permissions**

| Permission                  | Why                                                                                |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `identity`                  | Opens the Inkling sign-in window and returns the result to the extension.          |
| `storage`                   | Keeps the sign-in key and account email in the browser until the user disconnects. |
| `sidePanel`                 | Shows the connection status in Chrome's side panel.                                |
| `https://mail.google.com/*` | Adds the track button to drafts and the activity line to conversations.            |
| `https://mailinkling.com/*` | Creates trackers and reads their activity from the user's Inkling account.         |

**Remote code:** No. All code is in the package.

**Data collected in Chrome's form:** personally identifiable information, personal communications, and website content (links in a tracked draft). The three certifications below the list all apply: data is not sold, not used for anything unrelated, and not used for credit or lending.

**Test instructions:** Only the owner's Google account can sign in, so reviewers can see the signed-out popup and the track button, but cannot create a tracker. Say so in the form.

### Note for Mozilla's reviewers

> Build instructions are in `apps/extension/README.md`, under "Rebuild the Firefox package". Sign-in is limited to the service's owner, so the connected features cannot be tested with another account. The extension reads a draft's recipients, subject and links only when its button is clicked. When a conversation is open, it sends that conversation's ID to mailinkling.com to show its status.
