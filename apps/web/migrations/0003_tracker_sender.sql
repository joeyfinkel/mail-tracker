ALTER TABLE `trackers` ADD `sender_email` text;--> statement-breakpoint
-- Existing trackers get their account from the imported sent email, but only when exactly one account sent it.
UPDATE `trackers` SET `sender_email` = (
  SELECT min(`mailboxes`.`email`)
  FROM `messages`
  INNER JOIN `mailboxes` ON `mailboxes`.`id` = `messages`.`mailbox_id`
  WHERE `mailboxes`.`owner_id` = `trackers`.`owner_id`
    AND `messages`.`direction` = 'outbound'
    AND `messages`.`subject` = `trackers`.`subject`
    AND `messages`.`sent_at` BETWEEN `trackers`.`created_at` - 60000 AND `trackers`.`created_at` + 3600000
  HAVING count(DISTINCT `mailboxes`.`id`) = 1
);
