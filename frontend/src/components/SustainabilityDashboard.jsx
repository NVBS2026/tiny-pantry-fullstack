import { useMemo } from 'react';
import { useApp } from '../hooks/useApp';
import './SustainabilityDashboard.css';

export default function SustainabilityDashboard({ compact = false }) {
  const { orders, user } = useApp();

  const sustainabilityStats = useMemo(() => {
    if (!orders || orders.length === 0) {
      return {
        totalCO2Saved: 0,
        totalPlasticReduced: 0,
        totalFoodWasteReduced: 0,
        containersReturned: 0,
        containersPending: 0,
        totalOrders: 0,
        totalItems: 0
      };
    }

    let co2 = 0;
    let plastic = 0;
    let foodWaste = 0;
    let totalItems = 0;

    orders.forEach(order => {
      if (order.sustainabilityImpact) {
        const co2Match = order.sustainabilityImpact.co2Saved.match(/(\d+)/);
        const plasticMatch = order.sustainabilityImpact.plasticReduced.match(/(\d+)/);
        
        if (co2Match) co2 += parseInt(co2Match[1]);
        if (plasticMatch) plastic += parseInt(plasticMatch[1]);
        
        const wasteMatch = order.sustainabilityImpact.foodWasteReduced.match(/(\d+)/);
        if (wasteMatch) foodWaste += parseInt(wasteMatch[1]);
      }
      totalItems += order.items.length;
    });

    // Calculate average food waste reduction
    const avgFoodWaste = orders.length > 0 ? Math.round(foodWaste / orders.length) : 0;

    return {
      totalCO2Saved: co2,
      totalPlasticReduced: plastic,
      totalFoodWasteReduced: avgFoodWaste,
      containersReturned: Math.floor(orders.length * 0.7), // Mock: 70% return rate
      containersPending: orders.length - Math.floor(orders.length * 0.7),
      totalOrders: orders.length,
      totalItems
    };
  }, [orders]);

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'kg';
    }
    return num + 'g';
  };

  if (compact) {
    return (
      <div className="sustainability-dashboard-compact">
        <div className="dashboard-header">
          <span className="dashboard-icon">🌍</span>
          <h3>Your Environmental Impact</h3>
        </div>
        <div className="dashboard-stats-compact">
          <div className="stat-item">
            <span className="stat-value">{formatNumber(sustainabilityStats.totalCO2Saved)}</span>
            <span className="stat-label">CO₂ Saved</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{formatNumber(sustainabilityStats.totalPlasticReduced)}</span>
            <span className="stat-label">Plastic Reduced</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{sustainabilityStats.totalFoodWasteReduced}%</span>
            <span className="stat-label">Food Waste Reduced</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sustainability-dashboard">
      <div className="dashboard-header">
        <div className="dashboard-header-icon">🌍</div>
        <div className="dashboard-header-text">
          <h2>Sustainability Dashboard</h2>
          <p>Track your environmental impact over time</p>
        </div>
      </div>

      {/* Main Stats */}
      <div className="dashboard-main-stats">
        <div className="main-stat">
          <div className="main-stat-icon">🌱</div>
          <div className="main-stat-content">
            <span className="main-stat-value">{formatNumber(sustainabilityStats.totalCO2Saved)}</span>
            <span className="main-stat-label">Total CO₂ Saved</span>
            <span className="main-stat-comparison">
              Equivalent to planting {Math.round(sustainabilityStats.totalCO2Saved / 20 * 10) / 10} trees
            </span>
          </div>
        </div>

        <div className="main-stat">
          <div className="main-stat-icon">♻️</div>
          <div className="main-stat-content">
            <span className="main-stat-value">{formatNumber(sustainabilityStats.totalPlasticReduced)}</span>
            <span className="main-stat-label">Plastic Waste Reduced</span>
            <span className="main-stat-comparison">
              About {Math.round(sustainabilityStats.totalPlasticReduced / 5)} plastic bottles
            </span>
          </div>
        </div>

        <div className="main-stat">
          <div className="main-stat-icon">🍽️</div>
          <div className="main-stat-content">
            <span className="main-stat-value">{sustainabilityStats.totalFoodWasteReduced}%</span>
            <span className="main-stat-label">Food Waste Reduced</span>
            <span className="main-stat-comparison">
              Across {sustainabilityStats.totalOrders} orders
            </span>
          </div>
        </div>
      </div>

      {/* Container Return Status */}
      <div className="dashboard-section">
        <h3>Container Return Status</h3>
        <div className="container-stats">
          <div className="container-stat">
            <div className="container-stat-circle returned">
              <span>{sustainabilityStats.containersReturned}</span>
            </div>
            <span className="container-stat-label">Returned</span>
          </div>
          <div className="container-stat">
            <div className="container-stat-circle pending">
              <span>{sustainabilityStats.containersPending}</span>
            </div>
            <span className="container-stat-label">Pending</span>
          </div>
          <div className="container-stat">
            <div className="container-stat-circle total">
              <span>{sustainabilityStats.totalOrders}</span>
            </div>
            <span className="container-stat-label">Total Orders</span>
          </div>
        </div>
        <p className="container-info">
          ♻️ Return your containers within 30 days to receive your deposit refund and help us reduce waste!
        </p>
      </div>

      {/* Shopping Summary */}
      <div className="dashboard-section">
        <h3>Your Shopping Summary</h3>
        <div className="shopping-stats">
          <div className="shopping-stat">
            <span className="shopping-stat-value">{sustainabilityStats.totalOrders}</span>
            <span className="shopping-stat-label">Total Orders</span>
          </div>
          <div className="shopping-stat">
            <span className="shopping-stat-value">{sustainabilityStats.totalItems}</span>
            <span className="shopping-stat-label">Products Purchased</span>
          </div>
          <div className="shopping-stat">
            <span className="shopping-stat-value">{user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : 'N/A'}</span>
            <span className="shopping-stat-label">Member Since</span>
          </div>
        </div>
      </div>

      {/* Eco Tips */}
      <div className="dashboard-section eco-tips">
        <h3>💡 Eco Tips</h3>
        <ul className="tips-list">
          <li>
            <span className="tip-icon">🌿</span>
            <span>Buying micro-portions reduces food waste by up to 40% compared to bulk buying.</span>
          </li>
          <li>
            <span className="tip-icon">♻️</span>
            <span>Returning containers saves approximately 50g of plastic waste per container.</span>
          </li>
          <li>
            <span className="tip-icon">🚚</span>
            <span>Consolidating deliveries reduces carbon emissions from transportation.</span>
          </li>
          <li>
            <span className="tip-icon">🌍</span>
            <span>Choosing sustainable products supports eco-friendly manufacturing practices.</span>
          </li>
        </ul>
      </div>

      {/* Community Impact */}
      <div className="dashboard-section community-impact">
        <div className="community-icon">🤝</div>
        <div className="community-content">
          <h3>Community Impact</h3>
          <p>
            Together with {Math.floor(Math.random() * 5000 + 10000).toLocaleString()} other sustainable shoppers,
            we've saved <strong>{Math.floor(Math.random() * 500 + 500)}kg</strong> of CO₂ this month alone!
          </p>
          <p className="community-cta">
            Keep up the great work – every small choice makes a big difference. 🌱
          </p>
        </div>
      </div>
    </div>
  );
}