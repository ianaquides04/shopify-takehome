import 'dotenv/config';
import { eq } from 'drizzle-orm';

import { db, pool } from '../db.js';
import {
  stores,
  drops,
  dropProducts,
  activityLogs,
  recommendations,
} from './schema.js';

import {
  initialDrops,
  initialDropProducts,
  initialActivity,
  initialRecommendations,
} from '../../src/data/mockData.js';

async function seedDatabase() {
  try {
    console.log('Starting ODD Drop Manager database seeding...');

    // Find the local development store.
    const [store] = await db
      .select()
      .from(stores)
      .where(eq(stores.shopDomain, 'local-development.odd'))
      .limit(1);

    if (!store) {
      throw new Error('Local development store was not found.');
    }

    console.log(`Using store ID: ${store.id}`);

    // Prevent accidental duplicate seeding.
    const existingDrops = await db
      .select()
      .from(drops)
      .where(eq(drops.storeId, store.id))
      .limit(1);

    if (existingDrops.length > 0) {
      throw new Error(
        'Sample drops already exist. Seeding cancelled to prevent duplicates.',
      );
    }

    // Insert drops and preserve their sample IDs.
    await db.insert(drops).values(
      initialDrops.map((drop) => ({
        ...drop,
        storeId: store.id,
        startAt: drop.startAt ? new Date(drop.startAt) : null,
        endAt: drop.endAt ? new Date(drop.endAt) : null,
        createdAt: new Date(drop.createdAt),
        updatedAt: new Date(drop.updatedAt),
      })),
    );

    console.log(`Inserted ${initialDrops.length} drops.`);

    // Insert assigned products.
    await db.insert(dropProducts).values(
      initialDropProducts.map((product) => ({
        ...product,
        createdAt: new Date(product.createdAt),
      })),
    );

    console.log(`Inserted ${initialDropProducts.length} drop products.`);

    // Insert activity history.
    await db.insert(activityLogs).values(
      initialActivity.map((activity) => ({
        ...activity,
        storeId: store.id,
        createdAt: new Date(activity.createdAt),
      })),
    );

    console.log(`Inserted ${initialActivity.length} activity logs.`);

    // Insert recommendations.
    await db.insert(recommendations).values(
      initialRecommendations.map((recommendation) => ({
        ...recommendation,
        storeId: store.id,
        createdAt: new Date(recommendation.createdAt),
      })),
    );

    console.log(
      `Inserted ${initialRecommendations.length} recommendations.`,
    );

    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Database seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedDatabase();