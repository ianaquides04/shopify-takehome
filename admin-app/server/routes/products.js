import { Router } from 'express';
import { and, eq } from 'drizzle-orm';
import { db } from '../db.js';
import {
  drops,
  dropProducts,
  activityLogs,
} from '../db/schema.js';

const router = Router();

async function logActivity(storeId, dropId, action, description) {
  await db.insert(activityLogs).values({
    storeId,
    dropId,
    action,
    description,
  });
}

// Assign products to a drop
router.post('/drops/:id/products', async (req, res) => {
  try {
    const dropId = Number(req.params.id);
    const { products } = req.body;

    if (!Number.isInteger(dropId) || dropId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid drop ID.',
      });
    }

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one product.',
      });
    }

    const [drop] = await db
      .select()
      .from(drops)
      .where(
        and(
          eq(drops.id, dropId),
          eq(drops.storeId, req.storeId),
        ),
      )
      .limit(1);

    if (!drop) {
      return res.status(404).json({
        success: false,
        message: 'Drop not found.',
      });
    }

    const assigned = [];

    for (const item of products) {
      if (!item || !item.shopifyProductId || !item.productTitle) {
        continue;
      }

      const [existing] = await db
        .select()
        .from(dropProducts)
        .where(
          and(
            eq(dropProducts.dropId, dropId),
            eq(
              dropProducts.shopifyProductId,
              String(item.shopifyProductId),
            ),
          ),
        )
        .limit(1);

      if (existing) continue;

      await db.insert(dropProducts).values({
        dropId,
        shopifyProductId: String(item.shopifyProductId),
        productTitle: item.productTitle,
        productHandle: item.productHandle ?? null,
        price: item.price == null ? null : String(item.price),
        inventoryQuantity: Number(item.inventoryQuantity ?? 0),
        isFeatured: false,
      });

      const [created] = await db
        .select()
        .from(dropProducts)
        .where(
          and(
            eq(dropProducts.dropId, dropId),
            eq(
              dropProducts.shopifyProductId,
              String(item.shopifyProductId),
            ),
          ),
        )
        .limit(1);

      if (created) {
        assigned.push(created);

        await logActivity(
          drop.storeId,
          dropId,
          'product_assigned',
          `Added "${created.productTitle}" to "${drop.name}".`,
        );
      }
    }

    return res.status(201).json({
      success: true,
      data: assigned,
    });
  } catch (error) {
    console.error('Product assignment error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to assign products.',
    });
  }
});

// Remove a product from a drop
router.delete('/drops/:dropId/products/:productId', async (req, res) => {
  try {
    const dropId = Number(req.params.dropId);
    const productId = Number(req.params.productId);

    if (
      !Number.isInteger(dropId) || dropId <= 0 ||
      !Number.isInteger(productId) || productId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID.',
      });
    }

    // Verify that the drop belongs to the authenticated store first
    const [drop] = await db
      .select()
      .from(drops)
      .where(
        and(
          eq(drops.id, dropId),
          eq(drops.storeId, req.storeId),
        ),
      )
      .limit(1);

    if (!drop) {
      return res.status(404).json({
        success: false,
        message: 'Drop not found.',
      });
    }

    // Find the product assignment inside that drop
    const [product] = await db
      .select()
      .from(dropProducts)
      .where(
        and(
          eq(dropProducts.id, productId),
          eq(dropProducts.dropId, dropId),
        ),
      )
      .limit(1);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product assignment not found.',
      });
    }

    await db
      .delete(dropProducts)
      .where(
        and(
          eq(dropProducts.id, productId),
          eq(dropProducts.dropId, dropId),
        ),
      );

    await logActivity(
      drop.storeId,
      dropId,
      'product_removed',
      `Removed "${product.productTitle}" from "${drop.name}".`,
    );

    return res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Product removal error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to remove product.',
    });
  }
});

// Feature or unfeature a product
router.patch('/drops/:dropId/products/:productId/featured', async (req, res) => {
  try {
    const dropId = Number(req.params.dropId);
    const productId = Number(req.params.productId);
    const { isFeatured } = req.body;

    if (
      !Number.isInteger(dropId) || dropId <= 0 ||
      !Number.isInteger(productId) || productId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID.',
      });
    }

    if (typeof isFeatured !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isFeatured must be true or false.',
      });
    }

    // Verify that the drop belongs to the authenticated store first
    const [drop] = await db
      .select()
      .from(drops)
      .where(
        and(
          eq(drops.id, dropId),
          eq(drops.storeId, req.storeId),
        ),
      )
      .limit(1);

    if (!drop) {
      return res.status(404).json({
        success: false,
        message: 'Drop not found.',
      });
    }

    // Find the product assignment inside that drop
    const [product] = await db
      .select()
      .from(dropProducts)
      .where(
        and(
          eq(dropProducts.id, productId),
          eq(dropProducts.dropId, dropId),
        ),
      )
      .limit(1);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product assignment not found.',
      });
    }

    await db
      .update(dropProducts)
      .set({ isFeatured })
      .where(
        and(
          eq(dropProducts.id, productId),
          eq(dropProducts.dropId, dropId),
        ),
      );

    const [updated] = await db
      .select()
      .from(dropProducts)
      .where(
        and(
          eq(dropProducts.id, productId),
          eq(dropProducts.dropId, dropId),
        ),
      )
      .limit(1);

    if (product.isFeatured !== isFeatured) {
      await logActivity(
        drop.storeId,
        dropId,
        isFeatured ? 'product_featured' : 'product_unfeatured',
        isFeatured
          ? `Featured "${product.productTitle}" in "${drop.name}".`
          : `Unfeatured "${product.productTitle}" in "${drop.name}".`,
      );
    }

    return res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error('Featured product update error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update featured product.',
    });
  }
});

export default router;