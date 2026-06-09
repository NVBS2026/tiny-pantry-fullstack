import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './hooks/useApp';
import Header from './components/Header';
import Login from './pages/Login';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderTracking from './pages/OrderTracking';
import ContainerReturn from './pages/ContainerReturn';
import './App.css';

// Main App Content (inside AppProvider)
function AppContent() {
  const { isAuthenticated, placeOrder, getOrder, currentOrder } = useApp();
  
  const [currentPage, setCurrentPage] = useState('login');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);

  // Check authentication on load
  useEffect(() => {
    if (isAuthenticated()) {
      setCurrentPage('home');
    }
  }, []);

  // Navigation handlers
  const navigateTo = (page) => {
    setCurrentPage(page);
    if (page !== 'product') {
      setSelectedProduct(null);
    }
  };

  const handleLogin = (user) => {
    navigateTo('home');
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    navigateTo('product');
  };

  const handleCheckout = async (deliveryOption) => {
    try {
      const order = await placeOrder(deliveryOption);
      setLastOrder(order);
      navigateTo('confirmation');
    } catch (error) {
      console.error('Checkout failed:', error);
      alert('Failed to place order: ' + (error.message || 'Please try again'));
    }
  };

  const handleViewOrder = () => {
    navigateTo('tracking');
  };

  const handleContinueShopping = () => {
    navigateTo('home');
  };

  const handleBack = () => {
    navigateTo('home');
  };

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <Login onLogin={handleLogin} onNavigate={navigateTo} />;
      
      case 'home':
        return <Home onProductClick={handleProductClick} />;
      
      case 'product':
        return (
          <ProductDetail
            product={selectedProduct}
            onBack={handleBack}
            onAddToCart={(product, quantity, unit) => {
              const { addToCart } = useApp.getState();
              addToCart(product, quantity, unit);
            }}
          />
        );
      
      case 'cart':
        return (
          <Cart
            onCheckout={handleCheckout}
            onContinueShopping={handleContinueShopping}
          />
        );
      
      case 'confirmation':
        return (
          <OrderConfirmation
            order={lastOrder || currentOrder}
            onViewOrder={handleViewOrder}
            onContinueShopping={handleContinueShopping}
          />
        );
      
      case 'tracking':
        return (
          <OrderTracking
            order={lastOrder || currentOrder}
            onBack={handleBack}
            onViewAllOrders={() => navigateTo('home')}
          />
        );
      
      case 'orders':
        return (
          <OrderTracking
            order={currentOrder}
            onBack={() => navigateTo('home')}
            onViewAllOrders={() => navigateTo('home')}
          />
        );
      
      default:
        return <Home onProductClick={handleProductClick} />;
    }
  };

  // Pages that should show header
  const showHeader = ['home', 'product', 'cart', 'confirmation', 'tracking', 'orders', 'container-return'].includes(currentPage);

  return (
    <div className="app">
      {showHeader && (
        <Header 
          onNavigate={navigateTo} 
          currentPage={currentPage} 
        />
      )}
      <main className="app-main">
        {renderPage()}
      </main>
      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">🌱</span>
            <span><strong>Tiny Pantry</strong> - Sustainable Micro-Portions</span>
          </div>
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#sustainability">Sustainability</a>
            <a href="#contact">Contact</a>
          </div>
          <p className="footer-copy">© 2024 Tiny Pantry. Building a sustainable future together.</p>
        </div>
      </footer>
    </div>
  );
}

// Fix for accessing cart context in ProductDetail
function AppWithCartFix() {
  const { isAuthenticated, placeOrder, currentOrder, addToCart } = useApp();
  
  const [currentPage, setCurrentPage] = useState('login');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [containerReturnOrder, setContainerReturnOrder] = useState(null);

  useEffect(() => {
    if (isAuthenticated()) {
      setCurrentPage('home');
    }
  }, []);

  const navigateTo = (page) => {
    setCurrentPage(page);
    if (page !== 'product') {
      setSelectedProduct(null);
    }
  };

  const handleLogin = () => navigateTo('home');
  
  const handleProductClick = (product) => {
    setSelectedProduct(product);
    navigateTo('product');
  };

  const handleCheckout = async (deliveryOption) => {
    try {
      const order = await placeOrder(deliveryOption);
      setLastOrder(order);
      navigateTo('confirmation');
    } catch (error) {
      console.error('Checkout failed:', error);
      alert('Failed to place order: ' + (error.message || 'Please try again'));
    }
  };

  const handleViewOrder = () => navigateTo('tracking');
  const handleContinueShopping = () => navigateTo('home');
  const handleBack = () => navigateTo('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <Login onLogin={handleLogin} onNavigate={navigateTo} />;
      case 'home':
        return <Home onProductClick={handleProductClick} />;
      case 'product':
        return (
          <ProductDetail
            product={selectedProduct}
            onBack={handleBack}
            onAddToCart={addToCart}
          />
        );
      case 'cart':
        return (
          <Cart
            onCheckout={handleCheckout}
            onContinueShopping={handleContinueShopping}
          />
        );
      case 'confirmation':
        return (
          <OrderConfirmation
            order={lastOrder || currentOrder}
            onViewOrder={handleViewOrder}
            onContinueShopping={handleContinueShopping}
          />
        );
      case 'tracking':
      case 'orders':
        return (
          <OrderTracking
            order={lastOrder || currentOrder}
            onBack={handleBack}
            onViewAllOrders={() => navigateTo('home')}
            onReturnContainer={(order) => {
              setContainerReturnOrder(order);
              navigateTo('container-return');
            }}
          />
        );
      
      case 'container-return':
        return (
          <ContainerReturn
            onBack={handleBack}
            onSuccess={() => {
              // Optionally navigate to tracking or home
            }}
          />
        );
      
      default:
        return <Home onProductClick={handleProductClick} />;
    }
  };

  const showHeader = ['home', 'product', 'cart', 'confirmation', 'tracking', 'orders', 'container-return'].includes(currentPage);

  return (
    <div className="app">
      {showHeader && (
        <Header onNavigate={navigateTo} currentPage={currentPage} />
      )}
      <main className="app-main">
        {renderPage()}
      </main>
      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">🌱</span>
            <span><strong>Tiny Pantry</strong> - Sustainable Micro-Portions</span>
          </div>
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#sustainability">Sustainability</a>
            <a href="#contact">Contact</a>
          </div>
          <p className="footer-copy">© 2024 Tiny Pantry. Building a sustainable future together.</p>
        </div>
      </footer>
    </div>
  );
}

// Root App with Provider
function App() {
  return (
    <AppProvider>
      <AppWithCartFix />
    </AppProvider>
  );
}

export default App;