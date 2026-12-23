import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const owners = sqliteTable('owners', {
  id: text('id').primaryKey(),
  googleSubject: text('google_subject').notNull().unique(),
  email: text('email').notNull(),
  name: text('name'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

export const sessions = sqliteTable(
  'sessions',
  {
    tokenHash: text('token_hash').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => owners.id, { onDelete: 'cascade' }),
    client: text('client', { enum: ['web', 'extension'] }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('sessions_expires_at_idx').on(table.expiresAt)],
);

export const trackers = sqliteTable(
  'trackers',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => owners.id, { onDelete: 'cascade' }),
    publicToken: text('public_token').notNull().unique(),
    subject: text('subject'),
    // The Gmail account the email was sent from. Unknown for trackers made before this was recorded.
    senderEmail: text('sender_email'),
    // Gmail's conversation ID. Only replies have one, because a new conversation gets its ID when it is sent.
    threadId: text('thread_id'),
    recipientEmails: text('recipient_emails', { mode: 'json' }).$type<string[]>().notNull(),
    // A deleted tracker with links stays behind without its details, so the links in sent emails keep working.
    deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('trackers_owner_created_idx').on(table.ownerId, table.createdAt)],
);

export const trackerLinks = sqliteTable(
  'tracker_links',
  {
    id: text('id').primaryKey(),
    trackerId: text('tracker_id')
      .notNull()
      .references(() => trackers.id, { onDelete: 'cascade' }),
    publicToken: text('public_token').notNull().unique(),
    url: text('url').notNull(),
  },
  (table) => [index('tracker_links_tracker_idx').on(table.trackerId)],
);

export const trackerEvents = sqliteTable(
  'tracker_events',
  {
    id: text('id').primaryKey(),
    trackerId: text('tracker_id')
      .notNull()
      .references(() => trackers.id, { onDelete: 'cascade' }),
    linkId: text('link_id').references(() => trackerLinks.id, { onDelete: 'cascade' }),
    type: text('type', { enum: ['open', 'click'] }).notNull(),
    // Only `counted` events reach the metrics. The others are kept so the owner can see why they were left out.
    classification: text('classification', { enum: ['counted', 'duplicate', 'scanner', 'self'] }).notNull(),
    clientCategory: text('client_category', { enum: ['desktop', 'image-proxy', 'mobile', 'unknown'] }).notNull(),
    occurredAt: integer('occurred_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('tracker_events_tracker_occurred_idx').on(table.trackerId, table.occurredAt)],
);

export const mailboxes = sqliteTable('mailboxes', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id')
    .notNull()
    .references(() => owners.id, { onDelete: 'cascade' }),
  googleSubject: text('google_subject').notNull().unique(),
  email: text('email').notNull(),
  encryptedRefreshToken: text('encrypted_refresh_token').notNull(),
  status: text('status', { enum: ['importing', 'current', 'failing', 'reauthorize'] }).notNull(),
  // Gmail's position for incremental changes. It is captured before an import so nothing is missed while importing.
  historyId: text('history_id'),
  importPageToken: text('import_page_token'),
  syncedAt: integer('synced_at', { mode: 'timestamp_ms' }),
  // Set while a sync runs, so overlapping runs skip this mailbox. It expires in case a run is cut off.
  leaseExpiresAt: integer('lease_expires_at', { mode: 'timestamp_ms' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

export const messages = sqliteTable(
  'messages',
  {
    mailboxId: text('mailbox_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    id: text('id').notNull(),
    threadId: text('thread_id').notNull(),
    direction: text('direction', { enum: ['inbound', 'outbound'] }).notNull(),
    fromEmail: text('from_email').notNull(),
    fromName: text('from_name'),
    toEmails: text('to_emails', { mode: 'json' }).$type<string[]>().notNull(),
    subject: text('subject'),
    snippet: text('snippet'),
    sentAt: integer('sent_at', { mode: 'timestamp_ms' }).notNull(),
    // Newsletters, notifications and auto-replies never decide whose turn it is in a conversation.
    isAutomated: integer('is_automated', { mode: 'boolean' }).notNull(),
    expectsReply: integer('expects_reply', { mode: 'boolean' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.mailboxId, table.id] }),
    index('messages_thread_idx').on(table.mailboxId, table.threadId, table.sentAt),
    index('messages_waiting_idx').on(table.mailboxId, table.expectsReply, table.sentAt),
  ],
);

/** Hides a conversation until a newer message arrives. */
export const dismissals = sqliteTable(
  'dismissals',
  {
    mailboxId: text('mailbox_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    threadId: text('thread_id').notNull(),
    dismissedThrough: integer('dismissed_through', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.mailboxId, table.threadId] })],
);
