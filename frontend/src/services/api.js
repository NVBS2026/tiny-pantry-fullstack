/**
 * API Service - Backend communication
 * Handles all HTTP requests to the FastAPI backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Make an HTTP request to the API
 * @param {string} endpoint - API endpoint
 * @param {object} options - Fetch options
 * @returns {Promise<any>} Response data
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      // Handle case where detail is a dict with message and error fields
      let errorMessage = 'An error occurred';
      if (typeof data.detail === 'object' && data.detail !== null) {
        errorMessage = data.detail.error || data.detail.message || JSON.stringify(data.detail);
      } else {
        errorMessage = data.detail || data.error || 'An error occurred';
      }
      throw {
        message: errorMessage,
        status: response.status,
        data
      };
    }

    return data;
  } catch (error) {
    if (error.message) {
      throw error;
    }
    throw {
      message: 'Connection error. Please check if the backend is running.',
      status: 0
    };
  }
}

// ============================================
// AUTHENTICATION API
// ============================================

/**
 * Register a new user
 * @param {string} name - User's full name
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<{id: string, email: string, name: string, success: boolean}>}
 */
export async function registerUser(name, email, password) {
  return apiRequest('/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

/**
 * Log in a user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<{id: string, email: string, name: string, success: boolean}>}
 */
export async function loginUser(email, password) {
  return apiRequest('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Get user by ID
 * @param {string} userId - User's UUID
 * @returns {Promise<{id: string, email: string, name: string}>}
 */
export async function getUserById(userId) {
  return apiRequest(`/users/${userId}`);
}

// ============================================
// PRODUCTS API
// ============================================

/**
 * Get all products
 * @param {object} params - Query parameters
 * @returns {Promise<Array>} List of products
 */
export async function getProducts(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString ? `/products?${queryString}` : '/products';
  console.log('[API] Fetching products from:', endpoint);
  const data = await apiRequest(endpoint);
  console.log('[API] Products received:', Array.isArray(data) ? data.length : 0, 'products');
  if (Array.isArray(data) && data.length > 0) {
    console.log('[API] First product sample:', data[0]);
  }
  return data;
}

/**
 * Get a single product
 * @param {string} productId - Product UUID
 * @returns {Promise<object>} Product data
 */
export async function getProduct(productId) {
  return apiRequest(`/products/${productId}`);
}

// ============================================
// ORDERS API
// ============================================

/**
 * Create a new order
 * @param {object} orderData - Order data
 * @returns {Promise<object>} Created order
 */
export async function createOrder(orderData) {
  return apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
}

/**
 * Create an order with items
 * @param {object} orderData - Order data with items
 * @returns {Promise<object>} Created order
 */
export async function createOrderWithItems(orderData) {
  return apiRequest('/orders/with-items', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
}

/**
 * Get user's orders
 * @param {string} userId - User UUID
 * @returns {Promise<Array>} List of orders
 */
export async function getUserOrders(userId) {
  return apiRequest(`/orders?user_id=${userId}`);
}

/**
 * Get order by ID
 * @param {string} orderId - Order UUID
 * @returns {Promise<object>} Order data
 */
export async function getOrder(orderId) {
  return apiRequest(`/orders/${orderId}`);
}

// ============================================
// CONTAINER RETURNS API
// ============================================

/**
 * Create a container return
 * @param {object} returnData - Return data
 * @returns {Promise<object>} Created return
 */
export async function createContainerReturn(returnData) {
  return apiRequest('/container-returns', {
    method: 'POST',
    body: JSON.stringify(returnData),
  });
}

/**
 * Get user's container returns
 * @param {string} userId - User UUID
 * @returns {Promise<Array>} List of returns
 */
export async function getUserContainerReturns(userId) {
  return apiRequest(`/container-returns?user_id=${userId}`);
}

// ============================================
// HEALTH CHECK
// ============================================

/**
 * Check API health
 * @returns {Promise<object>} Health status
 */
export async function checkHealth() {
  return apiRequest('/health');
}

export default {
  registerUser,
  loginUser,
  getUserById,
  getProducts,
  getProduct,
  createOrder,
  createOrderWithItems,
  getUserOrders,
  getOrder,
  createContainerReturn,
  getUserContainerReturns,
  checkHealth,
};