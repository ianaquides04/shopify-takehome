import 'dotenv/config';
import { pool } from '../db.js';
import { encryptToken, decryptToken } from './token-encryption.js';

export async function refreshShopifyAccessToken(shopDomain) {
  const clientId = process.env.SHOPIFY_API_KEY;
  const clientSecret = process.env.SHOPIFY_API_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Shopify API credentials are not configured.');
  }

  // Retrieve the store's existing refresh token.
  const [rows] = await pool.execute(
    `SELECT refresh_token, refresh_token_expires_at
     FROM stores
     WHERE shop_domain = ?
     LIMIT 1`,
    [shopDomain],
  );

  if (!rows.length || !rows[0].refresh_token) {
    throw new Error('No Shopify refresh token found for this store.');
  }

  const store = rows[0];

  if (
    store.refresh_token_expires_at &&
    new Date(store.refresh_token_expires_at) <= new Date()
  ) {
    throw new Error('Shopify refresh token has expired. Reauthentication is required.');
  }

  const refreshToken = decryptToken(store.refresh_token);

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const response = await fetch(
    `https://${shopDomain}/admin/oauth/access_token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body,
    },
  );

  const tokenData = await response.json();

  if (!response.ok) {
    console.error('Shopify token refresh failed:', tokenData.error);
    throw new Error('Unable to refresh Shopify access token.');
  }

  const {
    access_token: accessToken,
    refresh_token: newRefreshToken,
    expires_in: expiresIn,
    refresh_token_expires_in: refreshTokenExpiresIn,
  } = tokenData;

  if (
    !accessToken ||
    !newRefreshToken ||
    !expiresIn ||
    !refreshTokenExpiresIn
  ) {
    throw new Error('Shopify returned an incomplete refreshed token response.');
  }

  const accessTokenExpiresAt = new Date(
    Date.now() + expiresIn * 1000,
  );

  const refreshTokenExpiresAt = new Date(
    Date.now() + refreshTokenExpiresIn * 1000,
  );

  // Save both rotated tokens together.
  await pool.execute(
    `UPDATE stores
     SET access_token = ?,
         refresh_token = ?,
         access_token_expires_at = ?,
         refresh_token_expires_at = ?
     WHERE shop_domain = ?`,
    [
      encryptToken(accessToken),
      encryptToken(newRefreshToken),
      accessTokenExpiresAt,
      refreshTokenExpiresAt,
      shopDomain,
    ],
  );

  return {
    shopDomain,
    accessTokenExpiresAt,
    refreshTokenExpiresAt,
  };
}