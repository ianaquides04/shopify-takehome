import { Router } from 'express';
import { and, eq, desc } from 'drizzle-orm';
import { db } from '../db.js';
import {
  drops,
  dropProducts,
  activityLogs,
} from '../db/schema.js';

const router = Router();

// Reusable activity logger
async function logActivity(storeId, dropId, action, description) {
  await db.insert(activityLogs).values({
    storeId,
    dropId,
    action,
    description,
  });
}

// GET all drops, including assigned products
router.get('/', async (req, res) => {
  try {
    const allDrops = await db
    .select()
    .from(drops)
    .where(eq(drops.storeId, req.storeId))
    .orderBy(desc(drops.createdAt));
    
    const result = await Promise.all(
      allDrops.map(async (drop) => {
        const products = await db
          .select()
          .from(dropProducts)
          .where(eq(dropProducts.dropId, drop.id));

        return { ...drop, products };
      }),
    );

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Failed to retrieve drops:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve drops.',
    });
  }
});

// GET one drop
router.get('/:id', async (req, res) => {
  try {
    const dropId = Number(req.params.id);

    if (!Number.isInteger(dropId) || dropId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid drop ID.',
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

    const products = await db
      .select()
      .from(dropProducts)
      .where(eq(dropProducts.dropId, dropId));

    res.json({
      success: true,
      data: { ...drop, products },
    });
  } catch (error) {
    console.error('Failed to retrieve drop:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve drop.',
    });
  }
});

// CREATE a drop
router.post('/', async (req, res) => {
  try {
    const { name, description, status, startAt, endAt } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Drop name is required.',
      });
    }

    const [result] = await db.insert(drops).values({
      storeId: req.storeId,
      name: name.trim(),
      description: description || '',
      status: status || 'draft',
      startAt: startAt ? new Date(startAt) : null,
      endAt: endAt ? new Date(endAt) : null,
    });

    const [createdDrop] = await db
      .select()
      .from(drops)
      .where(eq(drops.id, result.insertId));

    await logActivity(
      req.storeId,
      createdDrop.id,
      'drop_created',
      `Created drop "${createdDrop.name}".`,
    );

    res.status(201).json({
      success: true,
      data: { ...createdDrop, products: [] },
    });
  } catch (error) {
    console.error('Failed to create drop:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to create drop.',
    });
  }
});

// UPDATE a drop
router.put('/:id', async (req, res) => {
  try {
    const dropId = Number(req.params.id);
    const { name, description, status, startAt, endAt } = req.body;

    if (!Number.isInteger(dropId) || dropId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid drop ID.',
      });
    }

    if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Drop name cannot be empty.',
      });
    }

    const [existing] = await db
      .select()
      .from(drops)
      .where(
        and(
          eq(drops.id, dropId),
          eq(drops.storeId, req.storeId),
        ),
      )
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Drop not found.',
      });
    }

    await db.update(drops)
      .set({
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status }),
        ...(startAt !== undefined && {
          startAt: startAt ? new Date(startAt) : null,
        }),
        ...(endAt !== undefined && {
          endAt: endAt ? new Date(endAt) : null,
        }),
      })
      .where(
        and(
          eq(drops.id, dropId),
          eq(drops.storeId, req.storeId),
        ),
      )

    const [updatedDrop] = await db
      .select()
      .from(drops)
      .where(
        and(
          eq(drops.id, dropId),
          eq(drops.storeId, req.storeId),
        ),
      )

    const products = await db
      .select()
      .from(dropProducts)
      .where(eq(dropProducts.dropId, dropId));

    await logActivity(
      existing.storeId,
      dropId,
      'drop_updated',
      `Updated drop "${updatedDrop.name}".`,
    );

    res.json({
      success: true,
      data: { ...updatedDrop, products },
    });
  } catch (error) {
    console.error('Failed to update drop:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to update drop.',
    });
  }
});

// DELETE a drop
router.delete('/:id', async (req, res) => {
  try {
    const dropId = Number(req.params.id);

    if (!Number.isInteger(dropId) || dropId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid drop ID.',
      });
    }

    const [existing] = await db
      .select()
      .from(drops)
      .where(
        and(
          eq(drops.id, dropId),
          eq(drops.storeId, req.storeId),
        ),
      )
      .limit(1);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Drop not found.',
      });
    }

    // Log before deleting because the drop reference becomes null.
    await logActivity(
      existing.storeId,
      null,
      'drop_deleted',
      `Deleted drop "${existing.name}".`,
    );

    await db
      .delete(drops)
      .where(
        and(
          eq(drops.id, dropId),
          eq(drops.storeId, req.storeId),
        ),
      );

    res.json({
      success: true,
      message: 'Drop deleted successfully.',
    });
  } catch (error) {
    console.error('Failed to delete drop:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to delete drop.',
    });
  }
});

export default router;
