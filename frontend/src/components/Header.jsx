import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import './Header.css';

export default function Header({ onNavigate, currentPage }) {
  const { cartItemCount, user, logout, isAuthenticated } = useApp();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogoClick = () => {
    onNavigate('home');
  };

  const handleCartClick = () => {
    onNavigate('cart');
  };

  const handleOrdersClick = () => {
    onNavigate('orders');
    setShowUserMenu(false);
  };

  const handleLogout = () => {
    logout();
    onNavigate('login');
    setShowUserMenu(false);
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-logo" onClick={handleLogoClick} role="button" tabIndex={0}>
          <span className="header-logo-icon">🌱</span>
          <span className="header-logo-text">
            <strong>Tiny</strong> Pantry
          </span>
        </div>

        <nav className="header-nav">
          <button
            className={`header-nav-btn ${currentPage === 'home' ? 'active' : ''}`}
            onClick={() => onNavigate('home')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Shop</span>
          </button>

          <button
            className="header-cart-btn"
            onClick={handleCartClick}
            aria-label={`Shopping cart with ${cartItemCount} items`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartItemCount > 0 && (
              <span className="header-cart-badge">{cartItemCount}</span>
            )}
          </button>

          {isAuthenticated() && (
            <div className="header-user">
              <button
                className="header-user-btn"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                <div className="header-user-avatar">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="header-user-name">{user?.name || 'User'}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {showUserMenu && (
                <div className="header-user-menu">
                  <div className="header-user-menu-header">
                    <div className="header-user-avatar-large">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="header-user-menu-name">{user?.name}</p>
                      <p className="header-user-menu-email">{user?.email}</p>
                    </div>
                  </div>
                  <div className="header-user-menu-divider" />
                  <button className="header-user-menu-item" onClick={handleOrdersClick}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    My Orders
                  </button>
                  <button className="header-user-menu-item" onClick={handleLogout}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}