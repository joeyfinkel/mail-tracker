import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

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
    recipientEmails: text('recipient_emails', { mode: 'json' }).$type<string[]>().notNull(),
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
