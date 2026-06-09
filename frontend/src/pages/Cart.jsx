import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import Button from '../components/Button';
import { deliveryOptions, containerDeposit } from '../data/mockData';
import './Cart.css';

// Fallback image for products with missing or broken images
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=400&fit=crop';

export default function Cart({ onCheckout, onContinueShopping }) {
  const { cart, updateCartQuantity, removeFromCart, cartSubtotal, cartDeposit, containerDeposit: depositInfo } = useApp();
  const [selectedDelivery, setSelectedDelivery] = useState(deliveryOptions[0]);
  const [showCheckout, setShowCheckout] = useState(false);

  if (cart.length === 0 && !showCheckout) {
    return (
      <div className="cart">
        <div className="cart-empty">
          <div className="cart-empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Start shopping and add some products to your cart!</p>
          <Button variant="primary" onClick={onContinueShopping}>
            Browse Products
          </Button>
        </div>
      </div>
    );
  }

  const deliveryFee = selectedDelivery.price;
  const total = cartSubtotal + deliveryFee + cartDeposit;

  const handleQuantityChange = (index, delta) => {
    const newQuantity = cart[index].quantity + delta;
    updateCartQuantity(index, newQuantity);
  };

  const handleRemove = (index) => {
    removeFromCart(index);
  };

  const handleCheckout = () => {
    setShowCheckout(true);
  };

  const handlePlaceOrder = () => {
    onCheckout(selectedDelivery);
  };

  // Cart Items View
  if (!showCheckout) {
    return (
      <div className="cart">
        <h1 className="cart-title">Shopping Cart</h1>

        <div className="cart-content">
          <div className="cart-items">
            {cart.map((item, index) => {
              const pricePerUnit = item.product.basePrice / item.product.availableQuantities[0];
              const itemTotal = pricePerUnit * item.quantity * item.selectedUnit;

              return (
                <div key={`${item.product.id}-${item.selectedUnit}`} className="cart-item">
                  <img
                    src={item.product.image || FALLBACK_IMAGE}
                    alt={item.product.name}
                    className="cart-item-image"
                    onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                  />
                  <div className="cart-item-info">
                    <span className="cart-item-category">{item.product.category}</span>
                    <h3 className="cart-item-name">{item.product.name}</h3>
                    <p className="cart-item-quantity">
                      {item.selectedUnit} {item.product.unit}
                    </p>
                  </div>
                  <div className="cart-item-controls">
                    <div className="cart-item-quantity-control">
                      <button
                        className="quantity-btn"
                        onClick={() => handleQuantityChange(index, -1)}
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="quantity-value">{item.quantity}</span>
                      <button
                        className="quantity-btn"
                        onClick={() => handleQuantityChange(index, 1)}
                      >
                        +
                      </button>
                    </div>
                    <span className="cart-item-price">${itemTotal.toFixed(2)}</span>
                    <button
                      className="cart-item-remove"
                      onClick={() => handleRemove(index)}
                      aria-label={`Remove ${item.product.name} from cart`}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <div className="cart-summary-card">
              <h3 className="cart-summary-title">Order Summary</h3>

              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>${cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="cart-summary-row">
                <span>Container Deposit</span>
                <span>${cartDeposit.toFixed(2)}</span>
              </div>
              <p className="cart-summary-note">
                🔄 Container deposits are refunded when you return the reusable containers
              </p>

              <Button
                variant="primary"
                size="large"
                fullWidth
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </Button>

              <button className="cart-continue-shopping" onClick={onContinueShopping}>
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Checkout View
  return (
    <div className="cart">
      <button className="cart-back" onClick={() => setShowCheckout(false)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back to Cart
      </button>

      <h1 className="cart-title">Checkout</h1>

      <div className="checkout-content">
        <div className="checkout-form">
          {/* Delivery Options */}
          <section className="checkout-section">
            <h2 className="checkout-section-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              Delivery Options
            </h2>
            <div className="delivery-options">
              {deliveryOptions.map(option => (
                <label
                  key={option.id}
                  className={`delivery-option ${selectedDelivery.id === option.id ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={option.id}
                    checked={selectedDelivery.id === option.id}
                    onChange={() => setSelectedDelivery(option)}
                  />
                  <span className="delivery-option-icon">{option.icon}</span>
                  <div className="delivery-option-info">
                    <span className="delivery-option-name">{option.name}</span>
                    <span className="delivery-option-desc">{option.description}</span>
                  </div>
                  <span className="delivery-option-price">${option.price.toFixed(2)}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Payment Info (Mock) */}
          <section className="checkout-section">
            <h2 className="checkout-section-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
              Payment
            </h2>
            <div className="payment-info">
              <p>💳 Payment methods will be added in the full version.</p>
              <p className="text-muted">For this demo, orders can be placed without payment.</p>
            </div>
          </section>

          {/* Container Return Info */}
          <section className="checkout-section">
            <h2 className="checkout-section-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Container Return
            </h2>
            <div className="container-return-info">
              <div className="container-return-icon">♻️</div>
              <div className="container-return-content">
                <strong>Return & Get Refunded</strong>
                <p>{depositInfo.description}</p>
                <p className="container-return-impact">{depositInfo.environmentalImpact}</p>
              </div>
            </div>
          </section>
        </div>

        <div className="checkout-summary">
          <div className="checkout-summary-card">
            <h3>Order Summary</h3>

            <div className="checkout-items">
              {cart.map(item => (
                <div key={`${item.product.id}-${item.selectedUnit}`} className="checkout-item">
                  <span className="checkout-item-name">
                    {item.quantity}× {item.product.name}
                  </span>
                  <span className="checkout-item-qty">
                    {item.selectedUnit}{item.product.unit}
                  </span>
                </div>
              ))}
            </div>

            <div className="checkout-totals">
              <div className="checkout-total-row">
                <span>Subtotal</span>
                <span>${cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="checkout-total-row">
                <span>Delivery ({selectedDelivery.name})</span>
                <span>${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="checkout-total-row">
                <span>Container Deposit</span>
                <span>${cartDeposit.toFixed(2)}</span>
              </div>
              <div className="checkout-total-row total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="large"
              fullWidth
              onClick={handlePlaceOrder}
            >
              Place Order
            </Button>

            <p className="checkout-disclaimer">
              By placing this order, you agree to our terms and container return policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}