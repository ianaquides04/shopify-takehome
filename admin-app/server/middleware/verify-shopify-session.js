import { jwtVerify } from 'jose';

const SHOPIFY_API_KEY = process.env.SHOPIFY_API_KEY;
const SHOPIFY_API_SECRET = process.env.SHOPIFY_API_SECRET;

export async function verifyShopifySession(req, res, next) {
  try {
    if (!SHOPIFY_API_KEY || !SHOPIFY_API_SECRET) {
      throw new Error('Shopify API credentials are not configured.');
    }

    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Missing Shopify session token.',
      });
    }

    const token = authorization.slice(7);
    const secret = new TextEncoder().encode(SHOPIFY_API_SECRET);

    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
      audience: SHOPIFY_API_KEY,
      clockTolerance: 5,
    });

    const destination = new URL(payload.dest);
    const shopDomain = destination.hostname;

    if (
      destination.protocol !== 'https:' ||
      !shopDomain.endsWith('.myshopify.com') ||
      shopDomain === 'myshopify.com'
    ) {
      throw new Error('Invalid Shopify store domain.');
    }

    if (payload.iss !== `${destination.origin}/admin`) {
      throw new Error('Invalid Shopify token issuer.');
    }

    req.shopifySession = {
      shopDomain,
      userId: payload.sub,
      idToken: token,
    };

    next();
  } catch (error) {
    console.error('Shopify session verification failed:', error.message);

    return res
      .status(401)
      .set('X-Shopify-Retry-Invalid-Session-Request', '1')
      .json({
        error: 'Invalid or expired Shopify session.',
      });
  }
}