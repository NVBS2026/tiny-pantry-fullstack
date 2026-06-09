// Mock product data for Tiny Pantry
export const products = [
  {
    id: 1,
    name: "Organic Olive Oil",
    category: "Oils & Vinegars",
    description: "Cold-pressed extra virgin olive oil from sustainable Italian groves. Perfect for salads and light cooking.",
    basePrice: 8.99,
    unit: "ml",
    availableQuantities: [50, 100, 250, 500],
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop",
    sustainability: "Saved 85g CO2 by buying only what you need",
    inStock: true,
    tags: ["organic", "italian", "cold-pressed"]
  },
  {
    id: 2,
    name: "Raw Honey",
    category: "Sweeteners",
    description: "Unprocessed raw honey from local beekeepers. Rich in enzymes and natural antioxidants.",
    basePrice: 6.49,
    unit: "g",
    availableQuantities: [50, 100, 200, 500],
    image: "https://images.unsplash.com/photo-1587049352851-8d4e89133924?q=80&w=1200&auto=format&fit=crop",
    sustainability: "Saved 45g CO2 by buying only what you need",
    inStock: true,
    tags: ["raw", "local", "unprocessed"]
  },
  {
    id: 3,
    name: "Quinoa",
    category: "Grains",
    description: "Premium white quinoa, pre-washed and ready to cook. High protein superfood from Bolivian farms.",
    basePrice: 4.29,
    unit: "g",
    availableQuantities: [100, 250, 500, 1000],
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop",
    sustainability: "Saved 120g CO2 by buying only what you need",
    inStock: true,
    tags: ["protein", "gluten-free", "superfood"]
  },
  {
    id: 4,
    name: "Almond Butter",
    category: "Nut Butters",
    description: "Creamy almond butter made from roasted California almonds. No added sugar or oil.",
    basePrice: 7.99,
    unit: "g",
    availableQuantities: [50, 100, 200, 400],
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=400&fit=crop",
    sustainability: "Saved 95g CO2 by buying only what you need",
    inStock: true,
    tags: ["protein", "no-sugar", "creamy"]
  },
  {
    id: 5,
    name: "Coconut Milk",
    category: "Dairy Alternatives",
    description: "Rich and creamy coconut milk from sustainable Thai coconut farms. Perfect for curries and smoothies.",
    basePrice: 3.99,
    unit: "ml",
    availableQuantities: [100, 200, 400, 800],
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop",
    sustainability: "Saved 65g CO2 by buying only what you need",
    inStock: true,
    tags: ["vegan", "dairy-free", "thai"]
  },
  {
    id: 6,
    name: "Chia Seeds",
    category: "Seeds & Nuts",
    description: "Organic black chia seeds packed with omega-3 fatty acids and fiber. Great for smoothies and puddings.",
    basePrice: 5.49,
    unit: "g",
    availableQuantities: [50, 100, 200, 500],
    image: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=400&h=400&fit=crop",
    sustainability: "Saved 55g CO2 by buying only what you need",
    inStock: true,
    tags: ["omega-3", "organic", "fiber"]
  },
  {
    id: 7,
    name: "Maple Syrup",
    category: "Sweeteners",
    description: "Pure Grade A maple syrup from Vermont sugar maples. Naturally sweetened with rich caramel notes.",
    basePrice: 9.99,
    unit: "ml",
    availableQuantities: [50, 100, 200, 500],
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&h=400&fit=crop",
    sustainability: "Saved 75g CO2 by buying only what you need",
    inStock: true,
    tags: ["pure", "vermont", "grade-a"]
  },
  {
    id: 8,
    name: "Lentils",
    category: "Legumes",
    description: "French green lentils that hold their shape when cooked. Perfect for salads and soups.",
    basePrice: 3.49,
    unit: "g",
    availableQuantities: [100, 250, 500, 1000],
    image: "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?q=80&w=1200&auto=format&fit=crop",
    sustainability: "Saved 110g CO2 by buying only what you need",
    inStock: true,
    tags: ["protein", "french", "fiber"]
  },
  {
    id: 9,
    name: "Oat Milk",
    category: "Dairy Alternatives",
    description: "Creamy oat milk made from Swedish oats. Barista edition perfect for coffee and baking.",
    basePrice: 2.99,
    unit: "ml",
    availableQuantities: [100, 250, 500, 1000],
    image: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&h=400&fit=crop",
    sustainability: "Saved 80g CO2 by buying only what you need",
    inStock: true,
    tags: ["vegan", "barista", "swedish"]
  },
  {
    id: 10,
    name: "Dark Chocolate",
    category: "Snacks",
    description: "72% cacao dark chocolate from Ecuador. Ethically sourced with intense cocoa flavor.",
    basePrice: 4.99,
    unit: "g",
    availableQuantities: [50, 100, 200],
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&h=400&fit=crop",
    sustainability: "Saved 40g CO2 by buying only what you need",
    inStock: true,
    tags: ["fair-trade", "ecuador", "72-cacao"]
  },
  {
    id: 11,
    name: "Basmati Rice",
    category: "Grains",
    description: "Aged basmati rice from the Himalayan foothills. Extra long grains with aromatic fragrance.",
    basePrice: 3.79,
    unit: "g",
    availableQuantities: [250, 500, 1000, 2000],
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop",
    sustainability: "Saved 130g CO2 by buying only what you need",
    inStock: true,
    tags: ["aged", "himalayan", "aromatic"]
  },
  {
    id: 12,
    name: "Cashew Butter",
    category: "Nut Butters",
    description: "Smooth and mild cashew butter made from roasted cashews. Perfect for spreads and sauces.",
    basePrice: 8.49,
    unit: "g",
    availableQuantities: [50, 100, 200, 400],
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=400&fit=crop",
    sustainability: "Saved 85g CO2 by buying only what you need",
    inStock: true,
    tags: ["smooth", "mild", "versatile"]
  }
];

// Categories for filtering
export const categories = [
  "All",
  "Oils & Vinegars",
  "Sweeteners",
  "Grains",
  "Nut Butters",
  "Dairy Alternatives",
  "Seeds & Nuts",
  "Legumes",
  "Snacks"
];

// Delivery options
export const deliveryOptions = [
  {
    id: "standard",
    name: "Standard Delivery",
    description: "3-5 business days",
    price: 4.99,
    icon: "📦"
  },
  {
    id: "express",
    name: "Express Delivery",
    description: "1-2 business days",
    price: 8.99,
    icon: "🚀"
  },
  {
    id: "scheduled",
    name: "Scheduled Delivery",
    description: "Pick your date",
    price: 5.99,
    icon: "📅"
  }
];

// Container deposit info
export const containerDeposit = {
  amount: 0.50,
  description: "A small deposit is added for reusable containers. Return them within 30 days for a full refund!",
  environmentalImpact: "Each returned container saves approximately 50g of plastic waste."
};

// Sustainability metrics
export const sustainabilityMetrics = {
  averageCO2Saved: "85g",
  plasticReduced: "30g",
  waterSaved: "2.5L",
  foodWasteReduced: "15%"
};

// Mock user data
export const mockUser = {
  id: 1,
  email: "demo@tinypantry.com",
  name: "Demo User",
  joinDate: "2024-01-15",
  totalOrders: 12,
  co2Saved: "1.2kg",
  plasticReduced: "450g"
};