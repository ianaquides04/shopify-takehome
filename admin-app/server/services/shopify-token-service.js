import 'dotenv/config';
import { pool } from '../db.js';
import { encryptToken } from './token-encryption.js';

export async function exchangeShopifySessionToken({
  shopDomain,
  idToken,
}) {
  const clientId = process.env.SHOPIFY_API_KEY;
  const clientSecret = process.env.SHOPIFY_API_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Shopify API credentials are not configured.');
  }

  const tokenUrl = `https://${shopDomain}/admin/oauth/access_token`;

  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
    subject_token: idToken,
    subject_token_type: 'urn:ietf:params:oauth:token-type:id_token',
    requested_token_type:
      'urn:shopify:params:oauth:token-type:offline-access-token',
    client_id: clientId,
    client_secret: clientSecret,
    expiring: '1',
  });

  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  const tokenData = await response.json();

  if (!response.ok) {
    console.error('Shopify token exchange failed:', tokenData.error);

    throw new Error('Unable to exchange Shopify session token.');
  }

  const {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_in: expiresIn,
    refresh_token_expires_in: refreshTokenExpiresIn,
  } = tokenData;

  if (
    !accessToken ||
    !refreshToken ||
    !expiresIn ||
    !refreshTokenExpiresIn
  ) {
    throw new Error('Shopify returned an incomplete token response.');
  }

  const accessTokenExpiresAt = new Date(
    Date.now() + expiresIn * 1000,
  );

  const refreshTokenExpiresAt = new Date(
    Date.now() + refreshTokenExpiresIn * 1000,
  );

  await pool.execute(
    `INSERT INTO stores (
      shop_domain,
      access_token,
      refresh_token,
      access_token_expires_at,
      refresh_token_expires_at
    )
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      access_token = VALUES(access_token),
      refresh_token = VALUES(refresh_token),
      access_token_expires_at = VALUES(access_token_expires_at),
      refresh_token_expires_at = VALUES(refresh_token_expires_at)`,
    [
      shopDomain,
      encryptToken(accessToken),
      encryptToken(refreshToken),
      accessTokenExpiresAt,
      refreshTokenExpiresAt,
    ],
  );

  const [rows] = await pool.execute(
    'SELECT id FROM stores WHERE shop_domain = ? LIMIT 1',
    [shopDomain],
  );

  return {
    storeId: rows[0].id,
    shopDomain,
    accessTokenExpiresAt,
    refreshTokenExpiresAt,
  };
}
