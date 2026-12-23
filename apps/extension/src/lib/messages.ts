export type ExtensionSession = {
  accountEmail: string;
};

export type TrackerArtifact = {
  pixelUrl: string;
  trackerId: string;
};

export type ExtensionRequest =
  | { type: 'connect' }
  | { type: 'disconnect' }
  | { type: 'get-session' }
  | { type: 'open-dashboard' }
  | { type: 'create-tracker'; recipientEmails: string[]; senderEmail?: string | undefined; subject?: string };

export type ExtensionResponse =
  | { ok: true; session: ExtensionSession | null }
  | { ok: true; tracker: TrackerArtifact }
  | { ok: true }
  | { ok: false; error: string };
