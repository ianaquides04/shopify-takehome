export const API_BASE = import.meta.env.VITE_API_URL || '';
let shopifyAuthPromise = null;

export function authenticateShopifySessionRequest() {
  if (!shopifyAuthPromise) {
    shopifyAuthPromise = request('/api/auth/session', {
      method: 'POST',
    }).catch((error) => {
      shopifyAuthPromise = null;
      throw error;
    });
  }

  return shopifyAuthPromise;
}

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || 'Something went wrong.',
    );
  }

  return data;
}

// Database health
export async function fetchDbHealth(signal) {
  return request('/api/db-health', { signal });
}

// Activity
export async function fetchActivity(signal) {
  const result = await request('/api/activity', { signal });
  return result.data;
}

// Drops
export async function fetchDrops(signal) {
  const result = await request('/api/drops', { signal });
  return result.data;
}

export async function fetchDrop(id, signal) {
  const result = await request(`/api/drops/${id}`, { signal });
  return result.data;
}

export async function createDropRequest(values) {
  const result = await request('/api/drops', {
    method: 'POST',
    body: JSON.stringify(values),
  });

  return result.data;
}

export async function updateDropRequest(id, values) {
  const result = await request(`/api/drops/${id}`, {
    method: 'PUT',
    body: JSON.stringify(values),
  });

  return result.data;
}

export async function deleteDropRequest(id) {
  return request(`/api/drops/${id}`, {
    method: 'DELETE',
  });
}

// Products
export async function fetchShopifyProducts(signal) {
  const result = await request('/api/shopify/products', {
    signal,
  });

  return result.data;
}
export async function assignProductsRequest(dropId, products) {
  const result = await request(`/api/drops/${dropId}/products`, {
    method: 'POST',
    body: JSON.stringify({ products }),
  });

  return result.data;
}

export async function removeProductRequest(dropId, productId) {
  const result = await request(
    `/api/drops/${dropId}/products/${productId}`,
    { method: 'DELETE' },
  );

  return result.data;
}

export async function updateFeaturedRequest(dropId, productId, isFeatured) {
  const result = await request(
    `/api/drops/${dropId}/products/${productId}/featured`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isFeatured }),
    },
  );

  return result.data;
}

// Recommendations
export async function fetchRecommendations(signal) {
  const result = await request('/api/recommendations', { signal });
  return result.data;
}

export async function updateRecommendationReadRequest(id, isRead) {
  return request(`/api/recommendations/${id}/read`, {
    method: 'PATCH',
    body: JSON.stringify({ isRead }),
  });
}

export async function markAllRecommendationsReadRequest() {
  return request('/api/recommendations/read-all', {
    method: 'PATCH',
  });
}

export async function dismissRecommendationRequest(id) {
  return request(`/api/recommendations/${id}/dismiss`, {
    method: 'PATCH',
  });
}

export async function restoreRecommendationRequest(id) {
  return request(`/api/recommendations/${id}/restore`, {
    method: 'PATCH',
  });
}