CREATE TABLE `tracker_events` (
	`id` text PRIMARY KEY NOT NULL,
	`tracker_id` text NOT NULL,
	`link_id` text,
	`type` text NOT NULL,
	`classification` text NOT NULL,
	`client_category` text NOT NULL,
	`occurred_at` integer NOT NULL,
	FOREIGN KEY (`tracker_id`) REFERENCES `trackers`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`link_id`) REFERENCES `tracker_links`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tracker_events_tracker_occurred_idx` ON `tracker_events` (`tracker_id`,`occurred_at`);--> statement-breakpoint
CREATE TABLE `tracker_links` (
	`id` text PRIMARY KEY NOT NULL,
	`tracker_id` text NOT NULL,
	`public_token` text NOT NULL,
	`url` text NOT NULL,
	FOREIGN KEY (`tracker_id`) REFERENCES `trackers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tracker_links_public_token_unique` ON `tracker_links` (`public_token`);--> statement-breakpoint
CREATE INDEX `tracker_links_tracker_idx` ON `tracker_links` (`tracker_id`);--> statement-breakpoint
CREATE TABLE `trackers` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`public_token` text NOT NULL,
	`subject` text,
	`recipient_emails` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `owners`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trackers_public_token_unique` ON `trackers` (`public_token`);--> statement-breakpoint
CREATE INDEX `trackers_owner_created_idx` ON `trackers` (`owner_id`,`created_at`);