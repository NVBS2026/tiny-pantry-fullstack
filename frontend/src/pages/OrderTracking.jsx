import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import Button from '../components/Button';
import SustainabilityDashboard from '../components/SustainabilityDashboard';
import './OrderTracking.css';

// Fallback image for products with missing or broken images
const FALLBACK_IMAGE = 'https://www.eatingbyelaine.com/wp-content/uploads/2024/11/EBE-How-to-Cook-Lentils-9-1.jpg';

// Order status steps
const statusSteps = [
  { key: 'confirmed', label: 'Confirmed', icon: '✅', description: 'Order received and confirmed' },
  { key: 'preparing', label: 'Preparing', icon: '📦', description: 'Your order is being prepared' },
  { key: 'shipped', label: 'Shipped', icon: '🚚', description: 'Order is on its way' },
  { key: 'delivered', label: 'Delivered', icon: '🏠', description: 'Order delivered successfully' }
];

// Mock tracking updates for demo
const mockTrackingUpdates = [
  { status: 'confirmed', message: 'Your order has been confirmed!', time: 'Just now' },
  { status: 'preparing', message: 'Your items are being carefully portioned', time: '2 hours ago' },
  { status: 'shipped', message: 'Package picked up by delivery partner', time: '1 day ago' },
  { status: 'delivered', message: 'Package delivered to your address', time: '2 days ago' }
];

export default function OrderTracking({ order, onBack, onViewAllOrders, onReturnContainer }) {
  const { orders, updateOrderStatus } = useApp();
  const [selectedOrder, setSelectedOrder] = useState(order);
  const [showDemoControls, setShowDemoControls] = useState(false);

  // If no order passed, use the most recent order
  const displayOrder = selectedOrder || (orders && orders[0]);

  if (!displayOrder) {
    return (
      <div className="order-tracking">
        <div className="tracking-empty">
          <div className="tracking-empty-icon">📋</div>
          <h2>No orders found</h2>
          <p>You haven't placed any orders yet.</p>
          <Button onClick={onBack}>Start Shopping</Button>
        </div>
      </div>
    );
  }

  const statusIndex = statusSteps.findIndex(s => s.key === displayOrder.status);
  const isComplete = displayOrder.status === 'delivered';

  const getStatusDate = () => {
    switch (displayOrder.status) {
      case 'confirmed':
        return new Date(displayOrder.createdAt).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        });
      case 'delivered':
        return new Date(displayOrder.estimatedDelivery).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        });
      default:
        return 'In progress';
    }
  };

  const handleStatusChange = (newStatus) => {
    updateOrderStatus(displayOrder.id, newStatus);
    setSelectedOrder({ ...displayOrder, status: newStatus });
  };

  // Demo: Cycle through statuses
  const cycleStatus = () => {
    const currentIndex = statusSteps.findIndex(s => s.key === displayOrder.status);
    const nextIndex = (currentIndex + 1) % statusSteps.length;
    handleStatusChange(statusSteps[nextIndex].key);
  };

  return (
    <div className="order-tracking">
      {/* Header */}
      <div className="tracking-header">
        <button className="tracking-back" onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back
        </button>
        <div className="tracking-header-content">
          <h1>Order Tracking</h1>
          <span className="tracking-order-id">#{displayOrder.id}</span>
        </div>
        {onViewAllOrders && (
          <button className="tracking-view-all" onClick={onViewAllOrders}>
            View All Orders
          </button>
        )}
      </div>

      {/* Status Progress */}
      <div className="status-progress">
        <div className="status-progress-bar">
          {statusSteps.map((step, index) => (
            <div
              key={step.key}
              className={`status-step ${index <= statusIndex ? 'completed' : ''} ${index === statusIndex ? 'current' : ''}`}
            >
              <div className="status-step-icon">
                {step.icon}
              </div>
              <div className="status-step-info">
                <span className="status-step-label">{step.label}</span>
                {index <= statusIndex && (
                  <span className="status-step-desc">{step.description}</span>
                )}
              </div>
              {index < statusSteps.length - 1 && (
                <div className={`status-connector ${index < statusIndex ? 'completed' : ''}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="tracking-content">
        <div className="tracking-main">
          {/* Delivery Info */}
          <div className="tracking-card delivery-card">
            <h3>Delivery Information</h3>
            <div className="delivery-details">
              <div className="delivery-row">
                <span className="delivery-label">Estimated Delivery</span>
                <span className="delivery-value">
                  {new Date(displayOrder.estimatedDelivery).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              </div>
              <div className="delivery-row">
                <span className="delivery-label">Delivery Method</span>
                <span className="delivery-value">{displayOrder.deliveryOption.name}</span>
              </div>
              <div className="delivery-row">
                <span className="delivery-label">Order Date</span>
                <span className="delivery-value">
                  {new Date(displayOrder.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="tracking-card items-card">
            <h3>Order Items</h3>
            <div className="tracking-items">
              {displayOrder.items.map((item, index) => (
                <div key={index} className="tracking-item">
                  <img
                    src={item.product.image || FALLBACK_IMAGE}
                    alt={item.product.name}
                    className="tracking-item-image"
                    onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                  />
                  <div className="tracking-item-info">
                    <span className="tracking-item-name">{item.product.name}</span>
                    <span className="tracking-item-qty">
                      {item.quantity} × {item.selectedUnit}{item.product.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Container Return */}
          {!isComplete && (
            <div className="tracking-card container-card">
              <div className="container-card-header">
                <span className="container-icon">♻️</span>
                <h3>Container Return</h3>
              </div>
              <p className="container-info">
                Don't forget to return your reusable containers within 30 days of delivery to receive your deposit refund of <strong>${displayOrder.deposit.toFixed(2)}</strong>.
              </p>
            </div>
          )}

          {/* Return Button for Delivered Orders */}
          {isComplete && onReturnContainer && (
            <div className="tracking-card container-card">
              <div className="container-card-header">
                <span className="container-icon">♻️</span>
                <h3>Return Containers</h3>
              </div>
              <p className="container-info">
                Have containers from this order to return? Get your deposit refund of <strong>${displayOrder.deposit.toFixed(2)}</strong> by returning them now.
              </p>
              <Button 
                variant="primary" 
                size="small" 
                onClick={() => onReturnContainer(displayOrder)}
              >
                Start Return Process
              </Button>
            </div>
          )}
        </div>

        <div className="tracking-sidebar">
          {/* Environmental Impact - Compact Dashboard */}
          <SustainabilityDashboard compact={true} />

          {/* Order Summary */}
          <div className="tracking-card summary-card">
            <h3>Order Summary</h3>
            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${displayOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <span>${displayOrder.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="summary-row deposit">
                <span>Container Deposit</span>
                <span>${displayOrder.deposit.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>${displayOrder.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Demo Controls */}
          <div className="tracking-card demo-card">
            <button
              className="demo-toggle"
              onClick={() => setShowDemoControls(!showDemoControls)}
            >
              {showDemoControls ? 'Hide' : 'Show'} Demo Controls
            </button>
            {showDemoControls && (
              <div className="demo-controls">
                <p className="demo-label">Simulate Order Progress:</p>
                <div className="demo-buttons">
                  {statusSteps.map(step => (
                    <button
                      key={step.key}
                      className={`demo-btn ${displayOrder.status === step.key ? 'active' : ''}`}
                      onClick={() => handleStatusChange(step.key)}
                    >
                      {step.label}
                    </button>
                  ))}
                </div>
                <button className="demo-btn cycle-btn" onClick={cycleStatus}>
                  Cycle Status →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}