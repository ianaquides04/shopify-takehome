import { Router } from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '../db.js';
import {
  drops,
  dropProducts,
  recommendations,
} from '../db/schema.js';

const router = Router();

// Recommendation rules
const LOW_STOCK_THRESHOLD = 10;
const UPCOMING_DAYS = 7;

const MANAGED_TYPES = [
  'low_inventory',
  'upcoming_drop',
  'needs_attention',
  'product_organization',
];

// Create a consistent identity for each recommendation.
function getRecommendationKey(rec) {
  return [
    rec.recommendationType,
    rec.dropId,
    rec.message,
  ].join('|');
}

// Generate recommendations for the authenticated store.
async function generateRecommendations(storeId) {
  const storeDrops = await db
    .select()
    .from(drops)
    .where(eq(drops.storeId, storeId));

  const now = new Date();
  const upcomingLimit = new Date(
    now.getTime() + UPCOMING_DAYS * 24 * 60 * 60 * 1000,
  );

  const candidates = [];

  for (const drop of storeDrops) {
    const products = await db
      .select()
      .from(dropProducts)
      .where(eq(dropProducts.dropId, drop.id));

    // RULE 1: Low inventory
    for (const product of products) {
      const quantity = Number(product.inventoryQuantity);

      if (quantity <= LOW_STOCK_THRESHOLD) {
        let score = 80;

        if (quantity <= 0) {
          score = 100;
        } else if (quantity <= 3) {
          score = 95;
        }

        candidates.push({
          storeId,
          dropId: drop.id,
          recommendationType: 'low_inventory',
          message: `"${product.productTitle}" in "${drop.name}" has only ${quantity} units remaining.`,
          score,
        });
      }
    }

    // RULE 2: Upcoming scheduled drops
    if (drop.status === 'scheduled' && drop.startAt) {
      const startDate = new Date(drop.startAt);

      if (startDate >= now && startDate <= upcomingLimit) {
        candidates.push({
          storeId,
          dropId: drop.id,
          recommendationType: 'upcoming_drop',
          message: `"${drop.name}" is scheduled to launch within the next 7 days. Review it before launch.`,
          score: 85,
        });
      }
    }

    // RULE 3: Draft drops without products
    if (drop.status === 'draft' && products.length === 0) {
      candidates.push({
        storeId,
        dropId: drop.id,
        recommendationType: 'needs_attention',
        message: `"${drop.name}" is still a draft and has no products assigned.`,
        score: 75,
      });
    }

    // RULE 4: Drops with products but no featured product
    if (
      ['scheduled', 'active'].includes(drop.status) &&
      products.length > 0 &&
      !products.some((product) => product.isFeatured)
    ) {
      candidates.push({
        storeId,
        dropId: drop.id,
        recommendationType: 'product_organization',
        message: `"${drop.name}" has no featured product. Consider highlighting one.`,
        score: 60,
      });
    }
  }

  return candidates;
}

// GET recommendations and refresh generated recommendations.
router.get('/', async (req, res) => {
  try {
    const storeId = req.storeId;
    const candidates = await generateRecommendations(storeId);

    const existingRecommendations = await db
      .select()
      .from(recommendations)
      .where(eq(recommendations.storeId, storeId));

    const existingByKey = new Map(
      existingRecommendations.map((rec) => [
        getRecommendationKey(rec),
        rec,
      ]),
    );

    const desiredKeys = new Set();

    // Insert new recommendations or update existing scores.
    for (const candidate of candidates) {
      const key = getRecommendationKey(candidate);

      desiredKeys.add(key);

      const existing = existingByKey.get(key);

      if (existing) {
        if (existing.score !== candidate.score) {
          await db
            .update(recommendations)
            .set({ score: candidate.score })
            .where(
              and(
                eq(recommendations.id, existing.id),
                eq(recommendations.storeId, storeId),
              ),
            );
        }
      } else {
        await db.insert(recommendations).values(candidate);
      }
    }

    // Remove outdated generated recommendations.
    for (const existing of existingRecommendations) {
      if (
        MANAGED_TYPES.includes(existing.recommendationType) &&
        !desiredKeys.has(getRecommendationKey(existing))
      ) {
        await db
          .delete(recommendations)
          .where(
            and(
              eq(recommendations.id, existing.id),
              eq(recommendations.storeId, storeId),
            ),
          );
      }
    }

    // Return active recommendations, highest score first.
    const activeRecommendations = await db
      .select()
      .from(recommendations)
      .where(eq(recommendations.storeId, storeId))
      .orderBy(
        desc(recommendations.score),
        desc(recommendations.createdAt),
      );

    return res.json({
      success: true,
      data: activeRecommendations.filter(
        (rec) => !rec.isDismissed,
      ),
    });
  } catch (error) {
    console.error('Failed to generate recommendations:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to generate recommendations.',
    });
  }
});

// MARK ALL recommendations as read.
router.patch('/read-all', async (req, res) => {
  try {
    await db
      .update(recommendations)
      .set({ isRead: true })
      .where(eq(recommendations.storeId, req.storeId));

    return res.json({
      success: true,
      message: 'All recommendations marked as read.',
    });
  } catch (error) {
    console.error('Failed to mark recommendations as read:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update recommendations.',
    });
  }
});

// MARK ONE recommendation as read or unread.
router.patch('/:id/read', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isRead } = req.body;

    if (!Number.isInteger(id) || id <= 0 || typeof isRead !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Invalid recommendation ID or read status.',
      });
    }

    await db
      .update(recommendations)
      .set({ isRead })
      .where(
        and(
          eq(recommendations.id, id),
          eq(recommendations.storeId, req.storeId),
        ),
      );

    return res.json({
      success: true,
      message: 'Recommendation read status updated.',
    });
  } catch (error) {
    console.error('Failed to update recommendation:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update recommendation.',
    });
  }
});

// DISMISS one recommendation.
router.patch('/:id/dismiss', async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recommendation ID.',
      });
    }

    await db
      .update(recommendations)
      .set({ isDismissed: true })
      .where(
        and(
          eq(recommendations.id, id),
          eq(recommendations.storeId, req.storeId),
        ),
      );

    return res.json({
      success: true,
      message: 'Recommendation dismissed.',
    });
  } catch (error) {
    console.error('Failed to dismiss recommendation:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to dismiss recommendation.',
    });
  }
});

// RESTORE a dismissed recommendation (Undo).
router.patch('/:id/restore', async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recommendation ID.',
      });
    }

    await db
      .update(recommendations)
      .set({ isDismissed: false })
      .where(
        and(
          eq(recommendations.id, id),
          eq(recommendations.storeId, req.storeId),
        ),
      );

    return res.json({
      success: true,
      message: 'Recommendation restored.',
    });
  } catch (error) {
    console.error('Failed to restore recommendation:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to restore recommendation.',
    });
  }
});

export default router;
