import { useEffect, useState } from 'react';
import { useApp } from '../hooks/useApp';
import Button from '../components/Button';
import './OrderConfirmation.css';

// Fallback image for products with missing or broken images
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=400&fit=crop';

export default function OrderConfirmation({ order, onViewOrder, onContinueShopping }) {
  const { user } = useApp();
  const [showAnimation, setShowAnimation] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowAnimation(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!order) {
    return (
      <div className="order-confirmation">
        <div className="order-not-found">
          <p>No order found</p>
          <Button onClick={onContinueShopping}>Continue Shopping</Button>
        </div>
      </div>
    );
  }

  const orderDate = new Date(order.createdAt);
  const formattedDate = orderDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const formattedTime = orderDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="order-confirmation">
      {showAnimation && (
        <div className="confirmation-animation">
          <div className="checkmark-circle">
            <svg width="80" height="80" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r="38"
                fill="none"
                stroke="var(--success)"
                strokeWidth="4"
                className="circle-draw"
              />
              <path
                d="M24 40 L36 52 L56 28"
                fill="none"
                stroke="var(--success)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="check-draw"
              />
            </svg>
          </div>
        </div>
      )}

      <div className="confirmation-header">
        <div className="confirmation-icon">✅</div>
        <h1>Order Confirmed!</h1>
        <p className="confirmation-subtitle">
          Thank you for shopping sustainably, {user?.name || 'friend'}!
        </p>
      </div>

      <div className="confirmation-content">
        {/* Order Details Card */}
        <div className="confirmation-card">
          <div className="confirmation-card-header">
            <div>
              <span className="order-number-label">Order Number</span>
              <h2 className="order-number">{order.id}</h2>
            </div>
            <div className="order-date">
              <span>{formattedDate}</span>
              <span className="order-time">{formattedTime}</span>
            </div>
          </div>

          <div className="confirmation-card-body">
            <div className="delivery-info">
              <div className="delivery-info-icon">🚚</div>
              <div className="delivery-info-content">
                <strong>Estimated Delivery</strong>
                <p>
                  {new Date(order.estimatedDelivery).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
                <span className="delivery-badge">{order.deliveryOption.name}</span>
              </div>
            </div>

            {/* Order Items */}
            <div className="order-items">
              <h3>Order Items ({order.items.length})</h3>
              <div className="order-items-list">
                {order.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <img
                      src={item.product.image || FALLBACK_IMAGE}
                      alt={item.product.name}
                      className="order-item-image"
                      onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                    />
                    <div className="order-item-info">
                      <span className="order-item-name">{item.product.name}</span>
                      <span className="order-item-qty">
                        {item.quantity} × {item.selectedUnit}{item.product.unit}
                      </span>
                    </div>
                    <span className="order-item-price">
                      ${(item.product.basePrice / item.product.availableQuantities[0] * item.quantity * item.selectedUnit).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Totals */}
            <div className="order-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="total-row">
                <span>Delivery ({order.deliveryOption.name})</span>
                <span>${order.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="total-row deposit">
                <span>Container Deposit (refundable)</span>
                <span>${order.deposit.toFixed(2)}</span>
              </div>
              <div className="total-row grand-total">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sustainability Impact */}
        <div className="sustainability-impact">
          <div className="impact-header">
            <span className="impact-icon">🌍</span>
            <h3>Your Environmental Impact</h3>
          </div>
          <p className="impact-intro">
            By choosing micro-portions, you've made a positive difference:
          </p>
          <div className="impact-stats">
            <div className="impact-stat">
              <span className="impact-stat-value">🌱</span>
              <span className="impact-stat-number">{order.sustainabilityImpact.co2Saved}</span>
              <span className="impact-stat-label">CO₂ Saved</span>
            </div>
            <div className="impact-stat">
              <span className="impact-stat-value">♻️</span>
              <span className="impact-stat-number">{order.sustainabilityImpact.plasticReduced}</span>
              <span className="impact-stat-label">Plastic Reduced</span>
            </div>
            <div className="impact-stat">
              <span className="impact-stat-value">🍽️</span>
              <span className="impact-stat-number">{order.sustainabilityImpact.foodWasteReduced}</span>
              <span className="impact-stat-label">Food Waste Reduced</span>
            </div>
          </div>
          <p className="impact-message">
            Together, we're building a more sustainable future, one micro-portion at a time.
          </p>
        </div>

        {/* Container Return Reminder */}
        <div className="container-reminder">
          <div className="reminder-icon">♻️</div>
          <div className="reminder-content">
            <h3>Don't Forget to Return Containers!</h3>
            <p>
              Return your reusable containers within 30 days to receive your deposit refund.
              We'll send you a reminder before pickup.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="confirmation-actions">
          <Button variant="primary" onClick={onViewOrder}>
            Track Your Order
          </Button>
          <Button variant="secondary" onClick={onContinueShopping}>
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  );
}