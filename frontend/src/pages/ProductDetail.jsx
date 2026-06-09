import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import Button from '../components/Button';
import './ProductDetail.css';

// Fallback image for products with missing or broken images
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=400&fit=crop';

export default function ProductDetail({ product, onBack, onAddToCart }) {
  const { containerDeposit } = useApp();
  const [selectedQuantity, setSelectedQuantity] = useState(product?.availableQuantities?.[0] || 100);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="product-detail">
        <div className="product-detail-empty">
          <p>Product not found</p>
          <Button onClick={onBack}>Back to shop</Button>
        </div>
      </div>
    );
  }

  const pricePerUnit = product.basePrice / product.availableQuantities[0];
  const totalPrice = pricePerUnit * selectedQuantity * quantity;
  const deposit = containerDeposit.amount * quantity;

  const handleQuantitySelect = (qty) => {
    setSelectedQuantity(qty);
  };

  const handleCountChange = (delta) => {
    setQuantity(prev => Math.max(1, prev + delta));
  };

  const handleAddToCart = () => {
    onAddToCart(product, quantity, selectedQuantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="product-detail">
      <button className="product-detail-back" onClick={onBack}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back to shop
      </button>

      <div className="product-detail-content">
        {/* Image Section */}
        <div className="product-detail-image-section">
          <div className="product-detail-image-wrapper">
            <img
              src={product.image || FALLBACK_IMAGE}
              alt={product.name}
              className="product-detail-image"
              onError={(e) => {
                console.warn(`[ProductDetail] Image failed to load for ${product.name}:`, product.image);
                e.target.src = FALLBACK_IMAGE;
              }}
            />
          </div>
        </div>

        {/* Info Section */}
        <div className="product-detail-info">
          <span className="product-detail-category">{product.category}</span>
          <h1 className="product-detail-name">{product.name}</h1>
          <p className="product-detail-description">{product.description}</p>

          {/* Tags */}
          <div className="product-detail-tags">
            {product.tags.map(tag => (
              <span key={tag} className="product-detail-tag">
                {tag}
              </span>
            ))}
          </div>

          {/* Quantity Selection */}
          <div className="product-detail-section">
            <h3 className="product-detail-section-title">Select Quantity</h3>
            <div className="product-detail-quantity-options">
              {product.availableQuantities.map(qty => (
                <button
                  key={qty}
                  className={`quantity-option ${selectedQuantity === qty ? 'active' : ''}`}
                  onClick={() => handleQuantitySelect(qty)}
                >
                  <span className="quantity-value">{qty}</span>
                  <span className="quantity-unit">{product.unit}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Count Selector */}
          <div className="product-detail-section">
            <h3 className="product-detail-section-title">How many?</h3>
            <div className="product-detail-count">
              <button
                className="count-btn"
                onClick={() => handleCountChange(-1)}
                disabled={quantity <= 1}
              >
                −
              </button>
              <span className="count-value">{quantity}</span>
              <button
                className="count-btn"
                onClick={() => handleCountChange(1)}
              >
                +
              </button>
            </div>
          </div>

          {/* Price Summary */}
          <div className="product-detail-price-section">
            <div className="product-detail-price-row">
              <span>Price ({selectedQuantity}{product.unit} × {quantity})</span>
              <span className="product-detail-price">${totalPrice.toFixed(2)}</span>
            </div>
            <div className="product-detail-price-row">
              <span>Container deposit</span>
              <span>${deposit.toFixed(2)}</span>
            </div>
            <div className="product-detail-price-row total">
              <span>Total</span>
              <span>${(totalPrice + deposit).toFixed(2)}</span>
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button
            variant={added ? 'success' : 'primary'}
            size="large"
            fullWidth
            onClick={handleAddToCart}
            disabled={added}
          >
            {added ? (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Added to Cart!
              </>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                Add to Cart
              </>
            )}
          </Button>

          {/* Sustainability Message */}
          <div className="product-detail-sustainability">
            <div className="sustainability-icon">🌱</div>
            <div className="sustainability-content">
              <strong>You saved waste!</strong>
              <p>{product.sustainability}</p>
            </div>
          </div>

          {/* Container Info */}
          <div className="product-detail-container-info">
            <div className="container-info-icon">♻️</div>
            <div className="container-info-content">
              <strong>Reusable Container</strong>
              <p>{containerDeposit.description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}