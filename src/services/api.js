// API Service for Sisodiya Farm Roses
// Communicates with Node.js/Express/MongoDB backend on Render or localhost
const RAW_API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').trim();
const CLEAN_BASE = RAW_API_URL.replace(/\/+$/, '');
const API_BASE_URL = CLEAN_BASE.endsWith('/api') ? CLEAN_BASE : `${CLEAN_BASE}/api`;

/**
 * Safely parse JSON responses so HTML error pages (e.g., Render 404/502 during deploy)
 * produce a clear message instead of "Unexpected token '<' is not valid JSON".
 */
const parseJsonSafely = async (res, fallbackMessage) => {
  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();

  if (!contentType.includes('application/json')) {
    const trimmed = text.trim();
    if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html') || trimmed.startsWith('<')) {
      const err = new Error(
        `Backend returned HTML (HTTP ${res.status}) instead of JSON. If Render is redeploying, please wait ~30 seconds and click Retry Load.`
      );
      err.status = res.status;
      throw err;
    }
  }

  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      const err = new Error(fallbackMessage || `Invalid response from server (HTTP ${res.status})`);
      err.status = res.status;
      throw err;
    }
  }

  if (!res.ok) {
    const err = new Error(data.message || fallbackMessage || `Request failed (HTTP ${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
};

/**
 * Check backend connection and MongoDB status
 */
export const checkHealth = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    if (!res.ok) throw new Error('Backend not healthy');
    return await res.json();
  } catch (error) {
    return { status: 'offline', error: error.message };
  }
};

/**
 * Fetch all products from backend with optional filters
 */
export const fetchProducts = async (params = {}) => {
  try {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.search) query.append('search', params.search);

    const res = await fetch(`${API_BASE_URL}/products?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch products');
    const data = await res.json();
    return data.data || [];
  } catch (error) {
    console.warn('API fetch error, falling back to local dataset:', error.message);
    return null;
  }
};

/**
 * Fetch single product by ID
 */
export const fetchProductById = async (id) => {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.warn(`API fetch error for product ${id}:`, error.message);
    return null;
  }
};

/**
 * Create new retail or wholesale order
 */
export const submitOrder = async (orderData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to place order');
    return data;
  } catch (error) {
    console.error('Submit order API error:', error);
    throw error;
  }
};

/**
 * Farm Admin Login via PIN or password
 */
export const adminLogin = async (pin) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch live admin stats (Revenue, Orders, Daily Rose Stock)
 */
export const fetchAdminStats = async (token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.message || 'Failed to fetch admin stats');
      err.status = res.status;
      throw err;
    }
    return data.stats;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch orders for admin dashboard
 */
export const fetchAdminOrders = async (token, params = {}) => {
  try {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'All') query.append('status', params.status);
    if (params.orderType && params.orderType !== 'all') query.append('orderType', params.orderType);
    if (params.paymentStatus && params.paymentStatus !== 'All') query.append('paymentStatus', params.paymentStatus);
    if (params.search) query.append('search', params.search);

    const res = await fetch(`${API_BASE_URL}/orders?${query.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch orders');
    return data.data || [];
  } catch (error) {
    throw error;
  }
};

/**
 * Update Order Payment Status ('Pending Verification' | 'Paid' | 'COD')
 */
export const updateOrderPaymentStatus = async (id, paymentStatus, token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/orders/${id}/payment-status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ paymentStatus }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update payment status');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Reject Fake or Unverified UPI Payment (Cancels order & restores rose stock)
 */
export const rejectFakePayment = async (id, token, reason = 'Fake or unverifiable UPI UTR number') => {
  try {
    const res = await fetch(`${API_BASE_URL}/orders/${id}/reject-payment`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reason }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to reject payment');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch Payment Gateway Configuration
 */
export const getPaymentConfig = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/payment/config`);
    if (!res.ok) return { razorpayEnabled: false };
    return await res.json();
  } catch {
    return { razorpayEnabled: false };
  }
};

/**
 * Create Razorpay Order
 */
export const createRazorpayOrder = async ({ amount, receipt, notes }) => {
  try {
    const res = await fetch(`${API_BASE_URL}/payment/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, receipt, notes }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to initialize payment');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Verify Razorpay Signature
 */
export const verifyRazorpayPayment = async ({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  orderId,
}) => {
  try {
    const res = await fetch(`${API_BASE_URL}/payment/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        orderId,
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Payment verification failed');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update Order Status (Pending -> Accepted -> Dispatched -> Delivered)
 */
export const updateOrderStatus = async (id, status, token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/orders/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update order status');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update Product stock, prices, details
 */
export const updateProduct = async (id, updates, token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update product');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Quick stock adjustment
 */
export const updateStockQuick = async (id, stock, token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}/stock`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ stock }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update stock');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Add new rose product
 */
export const addProduct = async (productData, token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(productData),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to add product');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete rose product
 */
export const deleteProduct = async (id, token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete product');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Customer Registration (Retail & Wholesale)
 */
export const registerCustomer = async (userData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Customer Login
 */
export const loginCustomer = async (credentials) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch Current Customer Profile
 */
export const fetchCustomerProfile = async (token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch customer profile');
    return data.user;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch Current Customer Orders
 */
export const fetchCustomerOrders = async (token) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/my-orders`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch your orders');
    return data.orders || [];
  } catch (error) {
    throw error;
  }
};

/**
 * Public Live Order Tracking (by orderId and phone)
 */
export const trackOrderPublic = async ({ orderId, phone }) => {
  try {
    const query = new URLSearchParams({
      orderId: orderId.trim(),
      phone: phone.trim(),
    });

    const res = await fetch(`${API_BASE_URL}/orders/track?${query.toString()}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'No matching order found');
    return data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * ============================================================
 * ADMIN CRM MODULE (Customers Aggregation & Bulk Event Leads)
 * ============================================================
 */

/**
 * Fetch aggregated customers from Order collection (Admin protected)
 */
export const fetchCrmCustomers = async (token) => {
  const res = await fetch(`${API_BASE_URL}/crm/customers`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(res, 'Failed to fetch CRM customers');
  return data.data || [];
};

/**
 * Fetch all bulk/event inquiry leads (Admin protected)
 */
export const fetchCrmLeads = async (token, params = {}) => {
  const query = new URLSearchParams();
  if (params.status && params.status !== 'All') query.append('status', params.status);
  if (params.search) query.append('search', params.search);

  const res = await fetch(`${API_BASE_URL}/crm/leads?${query.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(res, 'Failed to fetch bulk leads');
  return data.data || [];
};

/**
 * Create a new bulk/event inquiry lead (Admin protected)
 */
export const createCrmLead = async (leadData, token) => {
  const res = await fetch(`${API_BASE_URL}/crm/leads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(leadData),
  });

  const data = await parseJsonSafely(res, 'Failed to create inquiry lead');
  return data.data;
};

/**
 * Update lead status, quote, or notes (Admin protected)
 */
export const updateCrmLead = async (id, updates, token) => {
  const res = await fetch(`${API_BASE_URL}/crm/leads/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });

  const data = await parseJsonSafely(res, 'Failed to update lead');
  return data.data;
};

/**
 * Delete a bulk inquiry lead (Admin protected)
 */
export const deleteCrmLead = async (id, token) => {
  const res = await fetch(`${API_BASE_URL}/crm/leads/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return await parseJsonSafely(res, 'Failed to delete lead');
};
