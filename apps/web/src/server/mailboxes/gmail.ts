import { z } from 'zod';

import { TOKEN_ENDPOINT } from '../auth/google';

const API = 'https://gmail.googleapis.com/gmail/v1/users/me';
const BATCH_ENDPOINT = 'https://gmail.googleapis.com/batch/gmail/v1';
const REVOKE_ENDPOINT = 'https://oauth2.googleapis.com/revoke';

/** Gmail recommends at most 50 requests in one batch to stay clear of its rate limits. */
export const BATCH_SIZE = 50;

const HEADERS = ['From', 'To', 'Cc', 'Subject', 'List-Unsubscribe', 'List-Id', 'Precedence', 'Auto-Submitted'];

export class AuthorizationLostError extends Error {}
/** Gmail no longer accepts a saved position, so the mailbox has to be imported again. */
export class PositionExpiredError extends Error {}
/** Gmail limits how much is read from one account per minute. The next run can simply continue. */
export class RateLimitedError extends Error {}

/** Gmail reports its rate limits as 429, or as 403 with a reason that sets them apart from missing permission. */
function isRateLimited(status: number, body: string) {
  return status === 429 || (status === 403 && /"(user)?rateLimitExceeded"/i.test(body));
}

function createRateLimitedError(body: string) {
  const reason = body.match(/"message":\s*"([^"]+)"/)?.[1] ?? 'no reason given';

  return new RateLimitedError(`Gmail asked to slow down: ${reason}`);
}

// Google advises waiting at least a second, and longer each time.
const RETRY_DELAYS_MS = [1000, 2000, 4000];

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

const messageSchema = z.object({
  id: z.string(),
  threadId: z.string(),
  internalDate: z.coerce.number(),
  labelIds: z.array(z.string()).default([]),
  snippet: z.string().default(''),
  payload: z.object({ headers: z.array(z.object({ name: z.string(), value: z.string() })).default([]) }).default({ headers: [] }),
});
const messageReference = z.object({ message: z.object({ id: z.string() }) });
const historySchema = z.object({
  historyId: z.string(),
  nextPageToken: z.string().optional(),
  history: z
    .array(
      z.object({
        id: z.string(),
        labelsAdded: z.array(messageReference).default([]),
        labelsRemoved: z.array(messageReference).default([]),
        messagesAdded: z.array(messageReference).default([]),
        messagesDeleted: z.array(messageReference).default([]),
      }),
    )
    .default([]),
});
const listSchema = z.object({ messages: z.array(z.object({ id: z.string() })).default([]), nextPageToken: z.string().optional() });

export type GmailMessage = z.infer<typeof messageSchema>;

type Credentials = { clientId: string; clientSecret: string; refreshToken: string };

/** Splits Gmail's multipart answer into the request index, status and JSON body of each part, which may arrive in any order. */
export function parseBatchResponse(contentType: string, body: string) {
  const boundary = contentType.match(/boundary="?([^";]+)"?/i)?.[1];

  if (!boundary) {
    throw new Error('Gmail returned a batch without a boundary');
  }

  return body
    .split(`--${boundary}`)
    .slice(1, -1)
    .map((part) => {
      const index = Number(part.match(/^Content-ID:\s*<response-item-(\d+)>/im)?.[1]);
      const status = Number(part.match(/HTTP\/[\d.]+ (\d{3})/)?.[1]);
      const json = part.slice(part.indexOf('{'), part.lastIndexOf('}') + 1);

      return { body: json ? (JSON.parse(json) as unknown) : null, index, status };
    });
}

export async function createGmailClient({ clientId, clientSecret, refreshToken }: Credentials, fetcher: typeof fetch, pause = wait) {
  const tokenResponse = await fetcher(TOKEN_ENDPOINT, {
    method: 'POST',
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (tokenResponse.status === 400) {
    const { error } = (await tokenResponse.json()) as { error?: string };

    if (error === 'invalid_grant') {
      throw new AuthorizationLostError('Google no longer accepts this mailbox connection');
    }
  }

  if (!tokenResponse.ok) {
    throw new Error(`Google refused to renew access with status ${tokenResponse.status}`);
  }

  const { access_token: accessToken } = z.object({ access_token: z.string() }).parse(await tokenResponse.json());
  const headers = { Authorization: `Bearer ${accessToken}` };

  async function get(path: string, parameters: Record<string, string>) {
    return fetcher(`${API}${path}?${new URLSearchParams(parameters)}`, { headers });
  }

  async function read<Schema extends z.ZodType>(response: Response, schema: Schema) {
    if (!response.ok) {
      const body = await response.text();

      if (isRateLimited(response.status, body)) {
        throw createRateLimitedError(body);
      }

      throw new Error(`Gmail answered with status ${response.status}`);
    }

    return schema.parse(await response.json());
  }

  async function sendBatch(ids: string[]) {
    const boundary = `batch_${crypto.randomUUID()}`;
    const query = new URLSearchParams([['format', 'metadata'], ...HEADERS.map((name) => ['metadataHeaders', name])]);
    const parts = ids.map(
      (id, index) =>
        `--${boundary}\r\nContent-Type: application/http\r\nContent-ID: <item-${index}>\r\n\r\nGET /gmail/v1/users/me/messages/${encodeURIComponent(id)}?${query}\r\n\r\n`,
    );
    const response = await fetcher(BATCH_ENDPOINT, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': `multipart/mixed; boundary=${boundary}` },
      body: `${parts.join('')}--${boundary}--`,
    });
    const body = await response.text();

    if (!response.ok) {
      if (isRateLimited(response.status, body)) {
        throw createRateLimitedError(body);
      }

      throw new Error(`Gmail answered a batch with status ${response.status}`);
    }

    const results = parseBatchResponse(response.headers.get('content-type') ?? '', body);

    if (results.length !== ids.length) {
      throw new Error('Gmail left out part of a batch');
    }

    return results.map(({ index, ...result }) => {
      const id = ids[index];

      if (!id) {
        throw new Error('Gmail answered a request that was not in the batch');
      }

      return { ...result, id };
    });
  }

  return {
    async getHistoryId() {
      const profile = await read(await get('/profile', {}), z.object({ historyId: z.string() }));

      return profile.historyId;
    },

    async listMessages(query: string, pageToken: string | null) {
      const parameters = { maxResults: String(BATCH_SIZE), q: query, ...(pageToken ? { pageToken } : {}) };

      const response = await get('/messages', parameters);

      if (pageToken && response.status === 400) {
        throw new PositionExpiredError('Gmail no longer accepts the saved import position');
      }

      return read(response, listSchema);
    },

    async listHistory(startHistoryId: string, pageToken?: string) {
      const response = await get('/history', { maxResults: '100', startHistoryId, ...(pageToken ? { pageToken } : {}) });

      if (response.status === 404) {
        throw new PositionExpiredError('Gmail no longer has changes from this far back');
      }

      return read(response, historySchema);
    },

    /** Reads up to one batch of messages. IDs that no longer exist are returned separately. */
    async getMessages(ids: string[]) {
      const messages: GmailMessage[] = [];
      const missingIds: string[] = [];
      let pendingIds = ids;

      for (let attempt = 0; pendingIds.length > 0; attempt += 1) {
        const limitedIds: string[] = [];
        let limitedBody = '';

        for (const { body, id, status } of await sendBatch(pendingIds)) {
          if (status === 200) {
            messages.push(messageSchema.parse(body));
          } else if (status === 404) {
            missingIds.push(id);
          } else if (isRateLimited(status, JSON.stringify(body))) {
            limitedIds.push(id);
            limitedBody = JSON.stringify(body);
          } else {
            throw new Error(`Gmail could not complete a batch (status ${status})`);
          }
        }

        const delay = RETRY_DELAYS_MS[attempt];

        if (limitedIds.length > 0) {
          if (delay === undefined) {
            throw createRateLimitedError(limitedBody);
          }

          await pause(delay);
        }

        // Gmail often answers part of a batch, so only the rest is requested again.
        pendingIds = limitedIds;
      }

      return { messages, missingIds };
    },
  };
}

export async function revokeAccess(refreshToken: string, fetcher: typeof fetch) {
  await fetcher(REVOKE_ENDPOINT, { method: 'POST', body: new URLSearchParams({ token: refreshToken }) });
}
