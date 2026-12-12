ALTER TABLE `stores` ADD `refresh_token` text;--> statement-breakpoint
ALTER TABLE `stores` ADD `access_token_expires_at` timestamp;--> statement-breakpoint
ALTER TABLE `stores` ADD `refresh_token_expires_at` timestamp;