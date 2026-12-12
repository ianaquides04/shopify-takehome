import { Router } from 'express';
import { desc, eq } from 'drizzle-orm';
import { db } from '../db.js';
import { activityLogs } from '../db/schema.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const logs = await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.storeId, req.storeId))
      .orderBy(desc(activityLogs.createdAt));

    return res.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    console.error('Activity retrieval error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve activity logs.',
    });
  }
});

export default router;