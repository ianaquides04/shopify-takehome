import { Router } from 'express';
import { pool } from '../db.js';
import { decryptToken } from '../services/token-encryption.js';
import { refreshShopifyAccessToken } from '../services/shopify-token-refresh.js';

const router = Router();

const SHOPIFY_API_VERSION = '2026-10';

const PRODUCTS_QUERY = `
  query Products($first: Int!) {
    products(first: $first, sortKey: TITLE) {
      nodes {
        id
        title
        handle
        status
        totalInventory
        featuredImage {
          url
          altText
        }
        variants(first: 1) {
          nodes {
            price
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

async function getStoreAccessToken(storeId, shopDomain) {
  const [rows] = await pool.execute(
    `SELECT access_token, access_token_expires_at
     FROM stores
     WHERE id = ?
     LIMIT 1`,
    [storeId],
  );

  if (!rows.length || !rows[0].access_token) {
    throw new Error('Shopify access token not found.');
  }

  let store = rows[0];

  const expiresAt = store.access_token_expires_at
    ? new Date(store.access_token_expires_at)
    : null;

  // Refresh the token if it expires within the next minute.
  if (expiresAt && expiresAt.getTime() <= Date.now() + 60000) {
    await refreshShopifyAccessToken(shopDomain);

    const [updatedRows] = await pool.execute(
      `SELECT access_token
       FROM stores
       WHERE id = ?
       LIMIT 1`,
      [storeId],
    );

    if (!updatedRows.length || !updatedRows[0].access_token) {
      throw new Error('Unable to retrieve refreshed Shopify token.');
    }

    store = updatedRows[0];
  }

  return decryptToken(store.access_token);
}

// GET actual products from the authenticated Shopify store.
router.get('/products', async (req, res) => {
  try {
    const shopDomain = req.store.shopDomain;

    const accessToken = await getStoreAccessToken(
      req.storeId,
      shopDomain,
    );

    const response = await fetch(
      `https://${shopDomain}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': accessToken,
        },
        body: JSON.stringify({
          query: PRODUCTS_QUERY,
          variables: {
            first: 100,
          },
        }),
      },
    );

    const result = await response.json();

    if (!response.ok || result.errors) {
      console.error(
        'Shopify product query failed:',
        result.errors ?? response.status,
      );

      return res.status(502).json({
        success: false,
        message: 'Unable to retrieve products from Shopify.',
      });
    }

    const products = result.data.products.nodes.map((product) => ({
      shopifyProductId: product.id,
      productTitle: product.title,
      productHandle: product.handle,
      price: product.variants.nodes[0]?.price ?? '0.00',
      inventoryQuantity: product.totalInventory ?? 0,
      imageUrl: product.featuredImage?.url ?? null,
      imageAlt: product.featuredImage?.altText ?? '',
      status: product.status,
    }));

    return res.json({
      success: true,
      data: products,
      pageInfo: result.data.products.pageInfo,
    });
  } catch (error) {
    console.error('Shopify products API error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to load Shopify products.',
    });
  }
});

export default router;