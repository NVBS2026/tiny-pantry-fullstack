import { useState, useMemo } from 'react';
import { useApp } from '../hooks/useApp';
import ProductCard from '../components/ProductCard';
import Input from '../components/Input';
import Button from '../components/Button';
import { categories } from '../data/mockData';
import './Home.css';

export default function Home({ onProductClick }) {
  const { products, productsLoading, productsError, addToCart } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  // Filter products based on search and category
  // NOTE: This must be called before any early returns to follow React Rules of Hooks
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = searchQuery === '' || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  // Show loading state
  if (productsLoading) {
    return (
      <div className="home">
        <section className="home-hero">
          <div className="home-hero-content">
            <h1 className="home-hero-title">Shop Sustainably</h1>
            <p className="home-hero-subtitle">
              Buy only what you need. Reduce waste. Save money.
            </p>
          </div>
        </section>
        <section className="home-products">
          <div className="home-loading">
            <div className="loading-spinner">🌱</div>
            <h3>Loading products...</h3>
            <p>Fresh products are being prepared for you</p>
          </div>
        </section>
      </div>
    );
  }

  // Show error state
  if (productsError) {
    return (
      <div className="home">
        <section className="home-hero">
          <div className="home-hero-content">
            <h1 className="home-hero-title">Shop Sustainably</h1>
            <p className="home-hero-subtitle">
              Buy only what you need. Reduce waste. Save money.
            </p>
          </div>
        </section>
        <section className="home-products">
          <div className="home-error">
            <div className="error-icon">😔</div>
            <h3>Failed to load products</h3>
            <p>{productsError}</p>
            <Button
              variant="primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
  };

  const handleProductClick = (product) => {
    onProductClick(product);
  };

  const handleQuickAdd = (product) => {
    const defaultQuantity = product.availableQuantities[0];
    addToCart(product, 1, defaultQuantity);
  };

  const activeFiltersCount = (searchQuery ? 1 : 0) + (selectedCategory !== 'All' ? 1 : 0);

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="home-hero">
        <div className="home-hero-content">
          <h1 className="home-hero-title">Shop Sustainably</h1>
          <p className="home-hero-subtitle">
            Buy only what you need. Reduce waste. Save money.
          </p>
          <div className="home-hero-stats">
            <div className="home-hero-stat">
              <span className="home-hero-stat-value">🌱</span>
              <span className="home-hero-stat-text">Micro portions</span>
            </div>
            <div className="home-hero-stat">
              <span className="home-hero-stat-value">♻️</span>
              <span className="home-hero-stat-text">Reusable containers</span>
            </div>
            <div className="home-hero-stat">
              <span className="home-hero-stat-value">🚚</span>
              <span className="home-hero-stat-text">Carbon neutral</span>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="home-filters">
        <div className="home-search">
          <Input
            placeholder="Search products, categories, or tags..."
            value={searchQuery}
            onChange={handleSearchChange}
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            }
          />
        </div>

        <div className="home-filter-controls">
          <Button
            variant="ghost"
            size="small"
            onClick={() => setShowFilters(!showFilters)}
            className={`filter-toggle ${showFilters ? 'active' : ''}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            Filters
            {activeFiltersCount > 0 && (
              <span className="filter-badge">{activeFiltersCount}</span>
            )}
          </Button>
        </div>

        {/* Category Filters */}
        {showFilters && (
          <div className="home-categories">
            {categories.map(category => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => handleCategoryClick(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Active filters summary */}
        {activeFiltersCount > 0 && (
          <div className="home-active-filters">
            {searchQuery && (
              <span className="active-filter">
                Search: "{searchQuery}"
                <button onClick={() => setSearchQuery('')}>×</button>
              </span>
            )}
            {selectedCategory !== 'All' && (
              <span className="active-filter">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory('All')}>×</button>
              </span>
            )}
            <button className="clear-filters" onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}>
              Clear all
            </button>
          </div>
        )}
      </section>

      {/* Products Grid */}
      <section className="home-products">
        <div className="home-products-header">
          <h2 className="home-products-title">
            {selectedCategory === 'All' ? 'All Products' : selectedCategory}
          </h2>
          <span className="home-products-count">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
          </span>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="products-grid">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={handleProductClick}
                onAddToCart={handleQuickAdd}
              />
            ))}
          </div>
        ) : (
          <div className="home-empty">
            <div className="home-empty-icon">🔍</div>
            <h3>No products found</h3>
            <p>Try adjusting your search or filters</p>
            <Button
              variant="secondary"
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </section>

      {/* Sustainability Banner */}
      <section className="home-sustainability">
        <div className="sustainability-banner">
          <div className="sustainability-banner-icon">🌍</div>
          <div className="sustainability-banner-content">
            <h3>Every purchase makes a difference</h3>
            <p>By choosing micro-portions, you're helping reduce food waste and packaging. Together, we've saved over 10,000kg of CO2 this month!</p>
          </div>
        </div>
      </section>
    </div>
  );
}