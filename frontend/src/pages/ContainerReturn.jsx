import { useState, useEffect } from 'react';
import { useApp } from '../hooks/useApp';
import Button from '../components/Button';
import Input from '../components/Input';
import './ContainerReturn.css';

// Container types available for return
const containerTypes = [
  { id: 'glass_jar', name: 'Glass Jar', icon: '🫙', deposit: 0.50 },
  { id: 'plastic_container', name: 'Plastic Container', icon: '📦', deposit: 0.30 },
  { id: 'metal_tin', name: 'Metal Tin', icon: '🥫', deposit: 0.40 },
  { id: 'paper_bag', name: 'Paper Bag', icon: '🛍️', deposit: 0.20 },
  { id: 'other', name: 'Other', icon: '♻️', deposit: 0.25 }
];

// Status display mapping
const statusDisplay = {
  Pending: { label: 'Pending', color: 'warning', icon: '⏳' },
  Processing: { label: 'Processing', color: 'info', icon: '🔄' },
  Completed: { label: 'Completed', color: 'success', icon: '✅' },
  Rejected: { label: 'Rejected', color: 'error', icon: '❌' },
  Cancelled: { label: 'Cancelled', color: 'neutral', icon: '🚫' }
};

export default function ContainerReturn({ onBack, onSuccess }) {
  const { user, createContainerReturn, orders } = useApp();
  const [step, setStep] = useState('select'); // 'select', 'confirm', 'submitted'
  const [selectedContainer, setSelectedContainer] = useState(containerTypes[0]);
  const [quantity, setQuantity] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submittedReturn, setSubmittedReturn] = useState(null);

  // Get eligible orders (delivered orders with containers)
  const eligibleOrders = (orders || []).filter(order => 
    order.status === 'delivered' && order.items && order.items.length > 0
  );

  // Calculate total deposit refund
  const totalRefund = quantity * selectedContainer.deposit;

  // Handle form submission
  const handleSubmit = async () => {
    if (!user) {
      setError('Must be logged in to create a return');
      return;
    }

    if (quantity < 1) {
      setError('Quantity must be at least 1');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await createContainerReturn(
        selectedContainer.id,
        quantity,
        selectedOrder?.id || null,
        notes
      );

      if (result.success) {
        setSubmittedReturn({
          containerType: selectedContainer.name,
          quantity,
          totalRefund,
          estimatedPickup: getEstimatedPickupDate()
        });
        setStep('submitted');
        if (onSuccess) onSuccess();
      } else {
        setError(result.error || 'Failed to create return request');
      }
    } catch (err) {
      setError(err.message || 'Failed to create return request');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate estimated pickup date (3-5 days from now)
  const getEstimatedPickupDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 4);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Environmental impact calculation
  const plasticReduced = quantity * 50; // 50g per container
  const co2Saved = quantity * 30; // 30g CO2 per container

  // Render select step
  if (step === 'select') {
    return (
      <div className="container-return">
        <div className="container-return-header">
          <button className="return-back" onClick={onBack}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back
          </button>
          <h1>Return Containers</h1>
          <p className="return-subtitle">Get your deposit back and help the environment!</p>
        </div>

        <div className="return-content">
          {/* Container Type Selection */}
          <section className="return-section">
            <h2>Select Container Type</h2>
            <div className="container-type-grid">
              {containerTypes.map(type => (
                <label
                  key={type.id}
                  className={`container-type-card ${selectedContainer.id === type.id ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="containerType"
                    value={type.id}
                    checked={selectedContainer.id === type.id}
                    onChange={() => setSelectedContainer(type)}
                  />
                  <span className="container-type-icon">{type.icon}</span>
                  <span className="container-type-name">{type.name}</span>
                  <span className="container-type-deposit">${type.deposit.toFixed(2)} deposit</span>
                </label>
              ))}
            </div>
          </section>

          {/* Quantity */}
          <section className="return-section">
            <h2>Quantity</h2>
            <div className="quantity-control">
              <button 
                className="quantity-btn" 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                −
              </button>
              <span className="quantity-value">{quantity}</span>
              <button className="quantity-btn" onClick={() => setQuantity(quantity + 1)}>
                +
              </button>
            </div>
          </section>

          {/* Link to Order (Optional) */}
          {eligibleOrders.length > 0 && (
            <section className="return-section">
              <h2>Link to Order (Optional)</h2>
              <select
                className="order-select"
                value={selectedOrder?.id || ''}
                onChange={(e) => {
                  const order = eligibleOrders.find(o => o.id === e.target.value);
                  setSelectedOrder(order || null);
                }}
              >
                <option value="">Select an order...</option>
                {eligibleOrders.map(order => (
                  <option key={order.id} value={order.id}>
                    Order #{order.id.slice(0, 8)}... - {new Date(order.createdAt).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </section>
          )}

          {/* Notes */}
          <section className="return-section">
            <h2>Additional Notes (Optional)</h2>
            <textarea
              className="notes-textarea"
              placeholder="Any special instructions or details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </section>

          {/* Summary */}
          <section className="return-section">
            <div className="return-summary">
              <h2>Return Summary</h2>
              <div className="summary-row">
                <span>Container Type</span>
                <span>{selectedContainer.icon} {selectedContainer.name}</span>
              </div>
              <div className="summary-row">
                <span>Quantity</span>
                <span>{quantity}</span>
              </div>
              <div className="summary-row highlight">
                <span>Deposit Refund</span>
                <span>${totalRefund.toFixed(2)}</span>
              </div>
            </div>
          </section>

          {/* Environmental Impact */}
          <section className="environmental-impact">
            <div className="impact-header">
              <span className="impact-icon">🌍</span>
              <h2>Environmental Impact</h2>
            </div>
            <p>By returning these containers, you're helping:</p>
            <div className="impact-stats">
              <div className="impact-stat">
                <span className="impact-stat-value">♻️</span>
                <span className="impact-stat-number">{plasticReduced}g</span>
                <span className="impact-stat-label">Plastic Waste Reduced</span>
              </div>
              <div className="impact-stat">
                <span className="impact-stat-value">🌱</span>
                <span className="impact-stat-number">{co2Saved}g</span>
                <span className="impact-stat-label">CO₂ Emissions Saved</span>
              </div>
            </div>
          </section>

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <div className="return-actions">
            <Button 
              variant="secondary" 
              onClick={onBack}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              onClick={handleSubmit}
              loading={isSubmitting}
            >
              Submit Return Request
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Render submitted step
  if (step === 'submitted' && submittedReturn) {
    return (
      <div className="container-return">
        <div className="container-return-header">
          <h1>Return Request Submitted!</h1>
        </div>

        <div className="return-content">
          <div className="submission-success">
            <div className="success-icon">✅</div>
            <h2>Thank you for returning!</h2>
            <p>Your container return request has been submitted successfully.</p>
          </div>

          <div className="return-details-card">
            <h3>Return Details</h3>
            <div className="detail-row">
              <span className="detail-label">Container Type</span>
              <span className="detail-value">{submittedReturn.containerType}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Quantity</span>
              <span className="detail-value">{submittedReturn.quantity}</span>
            </div>
            <div className="detail-row highlight">
              <span className="detail-label">Refund Amount</span>
              <span className="detail-value">${submittedReturn.totalRefund.toFixed(2)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Estimated Pickup</span>
              <span className="detail-value">{submittedReturn.estimatedPickup}</span>
            </div>
          </div>

          <div className="next-steps">
            <h3>Next Steps</h3>
            <ol>
              <li>We'll send you a confirmation email with pickup details.</li>
              <li>Prepare your containers for pickup (clean and dry).</li>
              <li>Our team will collect them on the scheduled date.</li>
              <li>Your deposit refund will be processed after pickup.</li>
            </ol>
          </div>

          <div className="environmental-impact">
            <div className="impact-header">
              <span className="impact-icon">🌍</span>
              <h3>Your Impact</h3>
            </div>
            <div className="impact-stats">
              <div className="impact-stat">
                <span className="impact-stat-value">♻️</span>
                <span className="impact-stat-number">{plasticReduced}g</span>
                <span className="impact-stat-label">Plastic Reduced</span>
              </div>
              <div className="impact-stat">
                <span className="impact-stat-value">🌱</span>
                <span className="impact-stat-number">{co2Saved}g</span>
                <span className="impact-stat-label">CO₂ Saved</span>
              </div>
            </div>
          </div>

          <div className="return-actions">
            <Button variant="primary" onClick={onBack}>
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}