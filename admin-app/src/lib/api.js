export const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:3001';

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
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

// Database health
export async function fetchDbHealth(signal) {
  return request('/api/db-health', { signal });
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