CREATE TABLE `dismissals` (
	`mailbox_id` text NOT NULL,
	`thread_id` text NOT NULL,
	`dismissed_through` integer NOT NULL,
	PRIMARY KEY(`mailbox_id`, `thread_id`),
	FOREIGN KEY (`mailbox_id`) REFERENCES `mailboxes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `mailboxes` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`google_subject` text NOT NULL,
	`email` text NOT NULL,
	`encrypted_refresh_token` text NOT NULL,
	`status` text NOT NULL,
	`history_id` text,
	`import_page_token` text,
	`synced_at` integer,
	`lease_expires_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `owners`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mailboxes_google_subject_unique` ON `mailboxes` (`google_subject`);--> statement-breakpoint
CREATE TABLE `messages` (
	`mailbox_id` text NOT NULL,
	`id` text NOT NULL,
	`thread_id` text NOT NULL,
	`direction` text NOT NULL,
	`from_email` text NOT NULL,
	`from_name` text,
	`to_emails` text NOT NULL,
	`subject` text,
	`snippet` text,
	`sent_at` integer NOT NULL,
	`is_automated` integer NOT NULL,
	`expects_reply` integer NOT NULL,
	PRIMARY KEY(`mailbox_id`, `id`),
	FOREIGN KEY (`mailbox_id`) REFERENCES `mailboxes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `messages_thread_idx` ON `messages` (`mailbox_id`,`thread_id`,`sent_at`);--> statement-breakpoint
CREATE INDEX `messages_waiting_idx` ON `messages` (`mailbox_id`,`expects_reply`,`sent_at`);