import {
  mysqlTable,
  int,
  varchar,
  text,
  mysqlEnum,
  timestamp,
  decimal,
  boolean,
  index,
  uniqueIndex,
} from 'drizzle-orm/mysql-core';

// 1. Shopify stores
// 1. Shopify stores
export const stores = mysqlTable('stores', {
  id: int('id').autoincrement().primaryKey(),

  shopDomain: varchar('shop_domain', { length: 255 }).notNull().unique(),

  // Encrypted Shopify credentials
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),

  // Token expiration timestamps
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

// 2. Product drops
export const drops = mysqlTable('drops', {
  id: int('id').autoincrement().primaryKey(),
  storeId: int('store_id')
    .notNull()
    .references(() => stores.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  status: mysqlEnum('status', [
    'draft',
    'scheduled',
    'active',
    'completed',
  ]).default('draft').notNull(),
  startAt: timestamp('start_at'),
  endAt: timestamp('end_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index('drops_store_id_idx').on(table.storeId),
]);

// 3. Products assigned to drops
export const dropProducts = mysqlTable('drop_products', {
  id: int('id').autoincrement().primaryKey(),
  dropId: int('drop_id')
    .notNull()
    .references(() => drops.id, { onDelete: 'cascade' }),
  shopifyProductId: varchar('shopify_product_id', { length: 255 }).notNull(),
  productTitle: varchar('product_title', { length: 255 }).notNull(),
  productHandle: varchar('product_handle', { length: 255 }),
  price: decimal('price', { precision: 10, scale: 2 }),
  inventoryQuantity: int('inventory_quantity').default(0).notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('drop_products_drop_id_idx').on(table.dropId),
  uniqueIndex('drop_products_unique_idx').on(
    table.dropId,
    table.shopifyProductId,
  ),
]);

// 4. Activity history
export const activityLogs = mysqlTable('activity_logs', {
  id: int('id').autoincrement().primaryKey(),
  storeId: int('store_id')
    .notNull()
    .references(() => stores.id, { onDelete: 'cascade' }),
  dropId: int('drop_id').references(() => drops.id, {
    onDelete: 'set null',
  }),
  action: varchar('action', { length: 100 }).notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('activity_logs_store_id_idx').on(table.storeId),
]);

// 5. Recommendations and scoring
export const recommendations = mysqlTable('recommendations', {
  id: int('id').autoincrement().primaryKey(),
  storeId: int('store_id')
    .notNull()
    .references(() => stores.id, { onDelete: 'cascade' }),
  dropId: int('drop_id').references(() => drops.id, {
    onDelete: 'set null',
  }),
  recommendationType: varchar('recommendation_type', { length: 100 }).notNull(),
  message: text('message').notNull(),
  score: int('score').default(0).notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  isDismissed: boolean('is_dismissed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('recommendations_store_id_idx').on(table.storeId),
]);