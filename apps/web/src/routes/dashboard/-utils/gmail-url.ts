/** Links to a conversation in the Gmail account it belongs to, whichever accounts the browser is signed in to. */
export function getGmailUrl(account: string, threadId: string) {
  return `https://mail.google.com/mail/?authuser=${encodeURIComponent(account)}#all/${threadId}`;
}
