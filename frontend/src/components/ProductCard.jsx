import './ProductCard.css';

// Fallback image for products with missing or broken images
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=400&fit=crop';

export default function ProductCard({ product, onClick, onAddToCart }) {
  const handleClick = () => {
    onClick(product);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    onAddToCart(product);
  };

  // Log image URL for debugging (especially for Lentils)
  console.log(`[ProductCard] ${product.name}: image_url =`, product.image);

  // Handle image load error - show fallback image
  const handleImageError = (e) => {
    console.warn(`[ProductCard] Image failed to load for ${product.name}:`, product.image);
    e.target.src = FALLBACK_IMAGE;
  };

  // Use fallback image if product.image is missing or invalid
  const imageUrl = product.image || FALLBACK_IMAGE;

  return (
    <div className="product-card" onClick={handleClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleClick()}>
      <div className="product-card-image-wrapper">
        <img
          src={imageUrl}
          alt={product.name}
          className="product-card-image"
          loading="lazy"
          onError={handleImageError}
        />
        {!product.inStock && (
          <div className="product-card-badge product-out-of-stock">
            Out of Stock
          </div>
        )}
      </div>
      <div className="product-card-body">
        <span className="product-card-category">{product.category}</span>
        <h3 className="product-card-title">{product.name}</h3>
        <p className="product-card-price">
          From ${product.basePrice.toFixed(2)}
        </p>
        <p className="product-card-unit">
          Available in {product.unit === 'ml' ? 'milliliters' : 'grams'}
        </p>
        <div className="product-card-actions">
          <span className="product-card-sustainability">
            🌱 {product.sustainability.replace('Saved ', '').replace(' by buying only what you need', '')}
          </span>
          <button
            className="product-card-add-btn"
            onClick={handleAddToCart}
            disabled={!product.inStock}
            aria-label={`Add ${product.name} to cart`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            Add
          </button>
        </div>
      </div>
    </div>
  );
}