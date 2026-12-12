import { eq } from 'drizzle-orm';
import { db } from '../db.js';
import { stores } from '../db/schema.js';

export async function resolveShopifyStore(req, res, next) {
  try {
    const shopDomain = req.shopifySession?.shopDomain;

    if (!shopDomain) {
      return res.status(401).json({
        success: false,
        message: 'Shopify store identity is missing.',
      });
    }

    const [store] = await db
      .select({
        id: stores.id,
        shopDomain: stores.shopDomain,
      })
      .from(stores)
      .where(eq(stores.shopDomain, shopDomain))
      .limit(1);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Shopify store is not registered.',
      });
    }

    req.store = store;
    req.storeId = store.id;

    next();
  } catch (error) {
    console.error('Store resolution failed:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to identify Shopify store.',
    });
  }
}