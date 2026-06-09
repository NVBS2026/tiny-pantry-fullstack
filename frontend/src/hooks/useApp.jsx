import { useState, useEffect, createContext, useContext } from 'react';
import { containerDeposit } from '../data/mockData';
import { 
  registerUser as apiRegister, 
  loginUser as apiLogin,
  getProducts as apiGetProducts,
  createOrderWithItems as apiCreateOrder,
  getUserOrders as apiGetUserOrders,
  createContainerReturn as apiCreateContainerReturn,
  getUserContainerReturns as apiGetContainerReturns
} from '../services/api';

// App Context
const AppContext = createContext(null);

// App Provider Component
export function AppProvider({ children }) {
  // User state
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('tinypantry_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Auth loading state
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Cart state
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('tinypantry_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState(null);

  // Current order (for tracking)
  const [currentOrder, setCurrentOrder] = useState(null);

  // Products state (fetched from database)
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(null);

  // Persist user to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('tinypantry_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('tinypantry_user');
    }
  }, [user]);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem('tinypantry_cart', JSON.stringify(cart));
  }, [cart]);

  // Fetch orders from API when user logs in
  useEffect(() => {
    if (user && user.id) {
      fetchOrders();
    } else {
      setOrders([]);
    }
  }, [user]);

  // Fetch orders from API
  const fetchOrders = async () => {
    if (!user || !user.id) return;
    
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const data = await apiGetUserOrders(user.id);
      // Transform API data to match frontend format
      const transformedOrders = data.map(order => transformOrderFromApi(order));
      setOrders(transformedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrdersError(error.message || 'Failed to load orders');
    } finally {
      setOrdersLoading(false);
    }
  };

  // Transform order from API to frontend format
  const transformOrderFromApi = (apiOrder) => {
    // Map API status to frontend status
    const statusMap = {
      'Pending': 'confirmed',
      'Confirmed': 'confirmed',
      'Processing': 'preparing',
      'Shipped': 'shipped',
      'Delivered': 'delivered',
      'Cancelled': 'cancelled'
    };

    return {
      id: apiOrder.id,
      items: apiOrder.items || [],
      subtotal: apiOrder.total_price || 0,
      deliveryOption: { id: 'standard', name: 'Standard Delivery', label: apiOrder.shipping_address || 'Standard' },
      deliveryFee: 4.99,
      deposit: 0.50 * (apiOrder.items || []).length,
      total: apiOrder.total_price || 0,
      status: statusMap[apiOrder.status] || 'confirmed',
      createdAt: apiOrder.created_at || new Date().toISOString(),
      estimatedDelivery: new Date(new Date(apiOrder.created_at || Date.now()).getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      sustainabilityImpact: calculateSustainabilityImpactFromItems(apiOrder.items || [])
    };
  };

  // Calculate sustainability impact from order items
  const calculateSustainabilityImpactFromItems = (items) => {
    const co2Saved = items.reduce((sum, item) => sum + 85, 0); // Default 85g per item
    return {
      co2Saved: `${co2Saved}g`,
      plasticReduced: `${items.length * 30}g`,
      foodWasteReduced: `${Math.round(items.length * 15)}%`
    };
  };

  // Fetch products from API on mount
  useEffect(() => {
    const fetchProducts = async () => {
      setProductsLoading(true);
      setProductsError(null);
      try {
        console.log('[useApp] Fetching products from API...');
        const data = await apiGetProducts();
        console.log('[useApp] Raw API response:', Array.isArray(data) ? data.length : 0, 'products');
        
        // Transform API data to match frontend format
        const transformedProducts = data.map(product => {
          const transformed = {
            id: product.id,
            name: product.name,
            category: product.category || 'Uncategorized',
            description: product.description || '',
            basePrice: product.price,
            unit: product.unit || 'g',
            availableQuantities: product.available_quantities || [50, 100, 250, 500],
            image: product.image_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=400&fit=crop',
            sustainability: product.sustainability || 'Saved 50g CO2 by buying only what you need',
            inStock: (product.stock_quantity || 0) > 0,
            tags: product.tags || []
          };
          return transformed;
        });
        
        console.log('[useApp] Transformed products:', transformedProducts.length);
        if (transformedProducts.length > 0) {
          console.log('[useApp] First product after transform:', transformedProducts[0]);
        }
        setProducts(transformedProducts);
      } catch (error) {
        console.error('[useApp] Error fetching products:', error);
        setProductsError(error.message || 'Failed to load products');
      } finally {
        setProductsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // ==========================================
  // AUTH FUNCTIONS (Real API)
  // ==========================================

  /**
   * Register a new user with the backend
   */
  const register = async (name, email, password) => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      const result = await apiRegister(name, email, password);
      
      if (result && result.id) {
        const newUser = {
          id: result.id,
          email: result.email,
          name: result.name,
          joinDate: new Date().toISOString().split('T')[0],
          totalOrders: 0,
          co2Saved: '0g',
          plasticReduced: '0g'
        };
        setUser(newUser);
        return { success: true, user: newUser };
      } else {
        throw new Error(result.error || 'Registration failed');
      }
    } catch (error) {
      const errorMessage = error.message || 'Registration failed. Please try again.';
      setAuthError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setAuthLoading(false);
    }
  };

  /**
   * Log in a user with the backend
   */
  const login = async (email, password) => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      const result = await apiLogin(email, password);
      
      if (result && result.id) {
        const loggedInUser = {
          id: result.id,
          email: result.email,
          name: result.name,
          joinDate: new Date().toISOString().split('T')[0],
          totalOrders: orders.length,
          co2Saved: '0g',
          plasticReduced: '0g'
        };
        setUser(loggedInUser);
        return { success: true, user: loggedInUser };
      } else {
        throw new Error(result.error || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please check your credentials.';
      setAuthError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setAuthError(null);
  };

  const isAuthenticated = () => user !== null;

  // ==========================================
  // CART FUNCTIONS
  // ==========================================

  const addToCart = (product, quantity, selectedUnit) => {
    const existingIndex = cart.findIndex(
      item => item.product.id === product.id && item.selectedUnit === selectedUnit
    );

    if (existingIndex > -1) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += quantity;
      setCart(newCart);
    } else {
      setCart([...cart, { product, quantity, selectedUnit }]);
    }
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const updateCartQuantity = (index, quantity) => {
    if (quantity <= 0) {
      removeFromCart(index);
    } else {
      const newCart = [...cart];
      newCart[index].quantity = quantity;
      setCart(newCart);
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartSubtotal = cart.reduce((sum, item) => {
    const pricePerUnit = item.product.basePrice / (item.product.availableQuantities[0] || 100);
    return sum + (pricePerUnit * item.quantity * item.selectedUnit);
  }, 0);

  const cartDeposit = cart.length * containerDeposit.amount;

  // ==========================================
  // ORDER FUNCTIONS
  // ==========================================

  /**
   * Place an order (sends to backend)
   */
  const placeOrder = async (deliveryOption) => {
    if (!user) {
      throw new Error('Must be logged in to place an order');
    }

    if (cart.length === 0) {
      throw new Error('Cart is empty');
    }

    const subtotal = cartSubtotal;
    const deliveryFee = deliveryOption.price;
    const deposit = cartDeposit;
    const total = subtotal + deliveryFee + deposit;

    // Prepare order items for API
    const items = cart.map(item => {
      const pricePerUnit = item.product.basePrice / (item.product.availableQuantities[0] || 100);
      return {
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: parseFloat((pricePerUnit * item.selectedUnit).toFixed(2))
      };
    });

    try {
      // Create order via API
      const orderData = {
        user_id: user.id,
        items: items,
        shipping_address: deliveryOption.label
      };

      const apiOrder = await apiCreateOrder(orderData);
      
      // Transform the API response to frontend format
      const newOrder = transformOrderFromApi(apiOrder);
      // Override with our calculated values for the frontend display
      newOrder.items = [...cart];
      newOrder.subtotal = subtotal;
      newOrder.deliveryOption = deliveryOption;
      newOrder.deliveryFee = deliveryFee;
      newOrder.deposit = deposit;
      newOrder.total = total;
      newOrder.sustainabilityImpact = calculateSustainabilityImpact(cart);

      // Update orders list
      setOrders([newOrder, ...orders]);
      setCurrentOrder(newOrder);
      clearCart();
      
      return newOrder;
    } catch (error) {
      console.error('Error placing order:', error);
      throw new Error(error.message || 'Failed to place order. Please try again.');
    }
  };

  const getOrder = (orderId) => {
    return orders.find(o => o.id === orderId) || currentOrder;
  };

  // Refresh orders from backend
  const refreshOrders = async () => {
    await fetchOrders();
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
    if (currentOrder && currentOrder.id === orderId) {
      setCurrentOrder({ ...currentOrder, status });
    }
  };

  // ==========================================
  // CONTAINER RETURN FUNCTIONS
  // ==========================================

  const createContainerReturn = async (containerType, quantity = 1, orderId = null) => {
    if (!user) {
      throw new Error('Must be logged in to create a return');
    }

    try {
      const returnData = {
        user_id: user.id,
        container_type: containerType,
        quantity,
        order_id: orderId,
        notes: ''
      };

      await apiCreateContainerReturn(returnData);
      return { success: true };
    } catch (error) {
      console.error('Error creating container return:', error);
      return { success: false, error: error.message };
    }
  };

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  function getEstimatedDelivery(deliveryId) {
    const date = new Date();
    switch (deliveryId) {
      case 'express':
        date.setDate(date.getDate() + 1);
        break;
      case 'scheduled':
        date.setDate(date.getDate() + 3);
        break;
      default:
        date.setDate(date.getDate() + 4);
    }
    return date.toISOString().split('T')[0];
  }

  function calculateSustainabilityImpact(cartItems) {
    const co2Saved = cartItems.reduce((sum, item) => {
      const match = item.product.sustainability.match(/(\d+)g/);
      return sum + (match ? parseInt(match[1]) : 50);
    }, 0);
    
    return {
      co2Saved: `${co2Saved}g`,
      plasticReduced: `${cartItems.length * 30}g`,
      foodWasteReduced: `${Math.round(cartItems.length * 15)}%`
    };
  }

  // ==========================================
  // CONTEXT VALUE
  // ==========================================

  const value = {
    // State
    user,
    cart,
    orders,
    ordersLoading,
    ordersError,
    currentOrder,
    products,
    productsLoading,
    productsError,
    authLoading,
    authError,
    
    // Auth
    login,
    register,
    logout,
    isAuthenticated,
    
    // Cart
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartItemCount,
    cartSubtotal,
    cartDeposit,
    
    // Orders
    placeOrder,
    getOrder,
    updateOrderStatus,
    refreshOrders,
    
    // Container Returns
    createContainerReturn,
    
    // Computed
    containerDeposit
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

// Custom hook to use app context
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}