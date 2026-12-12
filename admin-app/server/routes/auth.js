import express from 'express';
import { verifyShopifySession } from '../middleware/verify-shopify-session.js';
import { exchangeShopifySessionToken } from '../services/shopify-token-service.js';

const router = express.Router();

// Exchange a verified Shopify session token for offline access tokens.
router.post('/session', verifyShopifySession, async (req, res) => {
  try {
    const result = await exchangeShopifySessionToken({
      shopDomain: req.shopifySession.shopDomain,
      idToken: req.shopifySession.idToken,
    });

    res.json({
      success: true,
      message: 'Shopify store authenticated successfully.',
      data: result,
    });
  } catch (error) {
    console.error('Shopify authentication failed:', error.message);

    res.status(500).json({
      success: false,
      error: 'Unable to authenticate Shopify store.',
    });
  }
});

export default router;