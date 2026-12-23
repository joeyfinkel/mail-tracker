export type ExtensionSession = {
  accountEmail: string;
};

export type TrackedLink = { trackedUrl: string; url: string };

export type TrackerArtifact = {
  links: TrackedLink[];
  pixelUrl: string;
  trackerId: string;
};

export type Conversation = {
  engagement: { clicks: number; lastActivityAt: string | null; opens: number; trackedCount: number } | null;
  waiting: { since: string; who: 'others' | 'owner' } | null;
};

export type ConversationReference = { account: string; threadId: string };

export type ExtensionRequest =
  | { type: 'connect' }
  | { type: 'disconnect' }
  | { type: 'get-session' }
  | { type: 'open-dashboard'; path?: string }
  | ({ type: 'get-conversation' } & ConversationReference)
  | {
      type: 'create-tracker';
      links?: string[];
      recipientEmails: string[];
      senderEmail?: string | undefined;
      subject?: string | undefined;
      threadId?: string | undefined;
    };

export type ExtensionResponse =
  | { ok: true; session: ExtensionSession | null }
  | { ok: true; conversation: Conversation | null }
  | { ok: true; tracker: TrackerArtifact }
  | { ok: true }
  | { ok: false; error: string };
