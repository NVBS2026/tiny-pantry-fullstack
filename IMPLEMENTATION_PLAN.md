# Tiny Pantry Full-Stack Implementation Plan

## Executive Summary

This document outlines the complete implementation plan for converting the Tiny Pantry React MVP (Assignment 2) into a full-stack application (Assignment 3) with FastAPI backend, Supabase database, and deployment on Vercel (frontend) and Render (backend).

---

## 1. Application Architecture

### 1.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                │
│  ┌─────────────────────────────────────────────────────────────────────┐│
│  │                    React Frontend (Vercel)                           ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ ││
│  │  │   Pages     │  │ Components  │  │    Hooks    │  │   Utils     │ ││
│  │  │             │  │             │  │             │  │             │ ││
│  │  │ - Login     │  │ - Header    │  │ - useApp    │  │ - API       │ ││
│  │  │ - Home      │  │ - Button    │  │ - useCart   │  │ - Constants │ ││
│  │  │ - Product   │  │ - Input     │  │ - useAuth   │  │ - Validators│ ││
│  │  │ - Cart      │  │ - Card      │  │             │  │             │ ││
│  │  │ - Tracking  │  │             │  │             │  │             │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTPS/REST API
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              API LAYER                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐│
│  │                   FastAPI Backend (Render)                           ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ ││
│  │  │    Routes   │  │   Services  │  │    Models   │  │    Auth     │ ││
│  │  │             │  │             │  │             │  │             │ ││
│  │  │ /api/auth   │  │ - UserService││ - UserSchema│  │ - JWT       │ ││
│  │  │ /api/prod   │  │ - ProductService│- Product  │  │ - bcrypt    │ ││
│  │  │ /api/orders │  │ - OrderService │ - Order    │  │ - Middleware│ ││
│  │  │ /api/cart   │  │ - CartService  │ - CartItem │  │             │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ PostgreSQL Protocol
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐│
│  │                      Supabase (PostgreSQL)                           ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ ││
│  │  │    users    │  │   products  │  │    orders   │  │ order_items │ ││
│  │  │             │  │             │  │             │  │             │ ││
│  │  │ - id        │  │ - id        │  │ - id        │  │ - id        │ ││
│  │  │ - email     │  │ - name      │  │ - user_id   │  │ - order_id  │ ││
│  │  │ - password  │  │ - category  │  │ - status    │  │ - product_id│ ││
│  │  │ - name      │  │ - price     │  │ - total     │  │ - quantity  │ ││
│  │  │ - created   │  │ - in_stock  │  │ - created   │  │ - unit      │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ ││
│  │                                                                       ││
│  │  ┌─────────────────────────────────────────────────────────────────┐││
│  │  │                    Supabase Auth (Optional)                      │││
│  │  │  - Managed authentication                                         ││
│  │  │  - OAuth providers (Google, etc.)                                ││
│  │  │  - Session management                                            ││
│  │  └─────────────────────────────────────────────────────────────────┘││
│  └─────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React 19 + Vite | UI framework and build tool |
| Frontend Styling | CSS (existing) | Responsive UI styling |
| State Management | React Context + Hooks | Global state management |
| API Communication | Fetch API | HTTP requests to backend |
| Backend | FastAPI | REST API server |
| Database | Supabase (PostgreSQL) | Data persistence |
| Authentication | bcrypt + JWT | Secure authentication |
| Frontend Hosting | Vercel | Static hosting + CDN |
| Backend Hosting | Render | Application server hosting |
| Version Control | Git + GitHub | Source code management |

---

## 2. Frontend-Backend Interaction Diagram

### 2.1 Sequence Diagrams

#### Authentication Flow
```
User                Frontend            Backend             Supabase
 │                     │                   │                   │
 │── Register ────────>│                   │                   │
 │                     │── POST /register ─>│                   │
 │                     │                   │── insert user ────>│
 │                     │                   │<── user data ──────│
 │                     │<── user + token ──│                   │
 │<── Success ─────────│                   │                   │
 │                     │                   │                   │
 │── Login ───────────>│                   │                   │
 │                     │── POST /login ────>│                   │
 │                     │                   │── query user ─────>│
 │                     │                   │<── user data ──────│
 │                     │                   │── verify password  │
 │                     │<── user + token ──│                   │
 │<── Success ─────────│                   │                   │
```

#### Product Browsing Flow
```
User                Frontend            Backend             Supabase
 │                     │                   │                   │
 │── View Products ───>│                   │                   │
 │                     │── GET /products ──>│                   │
 │                     │                   │── select * ───────>│
 │                     │                   │<── products ───────│
 │                     │<── products JSON ─│                   │
 │<── Display list ────│                   │                   │
 │                     │                   │                   │
 │── View Detail ─────>│                   │                   │
 │                     │── GET /products/:id>│                  │
 │                     │                   │── select where ───>│
 │                     │                   │<── product ────────│
 │                     │<── product JSON ──│                   │
 │<── Display detail ──│                   │                   │
```

#### Cart & Checkout Flow
```
User                Frontend            Backend             Supabase
 │                     │                   │                   │
 │── Add to Cart ─────>│                   │                   │
 │                     │── POST /cart ─────>│                   │
 │                     │                   │── insert cart ────>│
 │                     │                   │<── cart item ──────│
 │                     │<── cart item ─────│                   │
 │<── Update UI ───────│                   │                   │
 │                     │                   │                   │
 │── Checkout ────────>│                   │                   │
 │                     │── POST /orders ───>│                   │
 │                     │                   │── insert order ───>│
 │                     │                   │── insert items ───>│
 │                     │                   │── update stock ───>│
 │                     │                   │<── order data ─────│
 │                     │<── order confirm ─│                   │
 │<── Confirmation ────│                   │                   │
```

#### Order Tracking Flow
```
User                Frontend            Backend             Supabase
 │                     │                   │                   │
 │── View Orders ─────>│                   │                   │
 │                     │── GET /orders ────>│                   │
 │                     │    (with auth)    │── select orders ──>│
 │                     │                   │<── orders ─────────│
 │                     │<── orders JSON ───│                   │
 │<── Display list ────│                   │                   │
 │                     │                   │                   │
 │── Track Order ─────>│                   │                   │
 │                     │── GET /orders/:id─>│                   │
 │                     │                   │── select order ───>│
 │                     │                   │<── order ──────────│
 │                     │<── order JSON ────│                   │
 │<── Display status ──│                   │                   │
```

### 2.2 API Communication Pattern

```javascript
// Frontend API Service Pattern
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Request interceptor (for auth tokens)
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }
  
  return response.json();
};

// API methods
export const api = {
  auth: {
    register: (data) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(data) })
  },
  products: {
    getAll: () => request('/api/products'),
    getById: (id) => request(`/api/products/${id}`),
    getByCategory: (category) => request(`/api/products?category=${category}`)
  },
  cart: {
    get: () => request('/api/cart'),
    addItem: (data) => request('/api/cart', { method: 'POST', body: JSON.stringify(data) }),
    updateItem: (id, data) => request(`/api/cart/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    removeItem: (id) => request(`/api/cart/${id}`, { method: 'DELETE' })
  },
  orders: {
    create: (data) => request('/api/orders', { method: 'POST', body: JSON.stringify(data) }),
    getUserOrders: () => request('/api/orders'),
    getOrder: (id) => request(`/api/orders/${id}`),
    updateStatus: (id, status) => request(`/api/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) })
  }
};
```

---

## 3. Database Schema Design

### 3.1 Entity Relationship Diagram

```
┌─────────────────────────┐
│         users           │
├─────────────────────────┤
│ PK id (UUID)            │
│    email (unique)       │
│    password_hash        │
│    name                 │
│    created_at           │
│    updated_at           │
└─────────────────────────┘
          │
          │ 1:N
          ▼
┌─────────────────────────┐
│        orders           │
├─────────────────────────┤
│ PK id (UUID)            │
│ FK user_id (UUID)       │
│    status               │
│    total_price          │
│    delivery_fee         │
│    container_deposit    │
│    delivery_option      │
│    delivery_address     │
│    estimated_delivery   │
│    created_at           │
│    updated_at           │
└─────────────────────────┘
          │
          │ 1:N
          ▼
┌─────────────────────────┐
│      order_items        │
├─────────────────────────┤
│ PK id (UUID)            │
│ FK order_id (UUID)      │
│ FK product_id (UUID)    │
│    quantity             │
│    unit                 │
│    selected_unit        │
│    price_at_purchase    │
│    sustainability_impact│
└─────────────────────────┘
          │
          │ N:1
          ▼
┌─────────────────────────┐
│       products          │
├─────────────────────────┤
│ PK id (UUID)            │
│    name                 │
│    category             │
│    description          │
│    base_price           │
│    unit                 │
│    available_quantities │
│    image_url            │
│    sustainability_text  │
│    co2_saved_grams      │
│    in_stock             │
│    stock_quantity       │
│    tags                 │
│    created_at           │
│    updated_at           │
└─────────────────────────┘

┌─────────────────────────┐
│     cart_items          │
├─────────────────────────┤
│ PK id (UUID)            │
│ FK user_id (UUID)       │
│ FK product_id (UUID)    │
│    quantity             │
│    selected_unit        │
│    created_at           │
└─────────────────────────┘
```

### 3.2 SQL Schema Definition

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    available_quantities INTEGER[] NOT NULL,
    image_url TEXT,
    sustainability_text TEXT,
    co2_saved_grams INTEGER DEFAULT 0,
    in_stock BOOLEAN DEFAULT true,
    stock_quantity INTEGER DEFAULT 100,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    total_price DECIMAL(10,2) NOT NULL,
    delivery_fee DECIMAL(10,2) NOT NULL,
    container_deposit DECIMAL(10,2) NOT NULL,
    delivery_option VARCHAR(50) NOT NULL,
    delivery_address TEXT,
    estimated_delivery DATE,
    sustainability_impact JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL,
    unit VARCHAR(50) NOT NULL,
    selected_unit INTEGER NOT NULL,
    price_at_purchase DECIMAL(10,2) NOT NULL,
    sustainability_impact JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cart Items table (for persistent carts)
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL,
    selected_unit INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, product_id, selected_unit)
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_in_stock ON products(in_stock);
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 3.3 Supabase Row Level Security (RLS) Policies

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Users can only view their own data
CREATE POLICY "Users can view own data" ON users
    FOR SELECT
    USING (auth.uid()::text = id::text);

-- Orders policies
CREATE POLICY "Users can view own orders" ON orders
    FOR SELECT
    USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create own orders" ON orders
    FOR INSERT
    WITH CHECK (auth.uid()::text = user_id::text);

-- Order items (read through orders)
CREATE POLICY "Users can view own order items" ON order_items
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = order_items.order_id 
            AND orders.user_id::text = auth.uid()::text
        )
    );

-- Cart policies
CREATE POLICY "Users can manage own cart" ON cart_items
    FOR ALL
    USING (auth.uid()::text = user_id::text)
    WITH CHECK (auth.uid()::text = user_id::text);

-- Products are publicly readable
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are publicly readable" ON products
    FOR SELECT
    TO authenticated, anon
    USING (true);
```

---

## 4. API Endpoint Design

### 4.1 Complete API Reference

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| **Authentication** | | | |
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | User login | No |
| POST | `/api/auth/logout` | User logout | Yes |
| GET | `/api/auth/me` | Get current user | Yes |
| **Products** | | | |
| GET | `/api/products` | List all products | No |
| GET | `/api/products/:id` | Get product by ID | No |
| GET | `/api/products?category=:cat` | Filter by category | No |
| GET | `/api/products?search=:query` | Search products | No |
| **Cart** | | | |
| GET | `/api/cart` | Get user's cart | Yes |
| POST | `/api/cart/items` | Add item to cart | Yes |
| PUT | `/api/cart/items/:id` | Update cart item | Yes |
| DELETE | `/api/cart/items/:id` | Remove from cart | Yes |
| DELETE | `/api/cart` | Clear cart | Yes |
| **Orders** | | | |
| POST | `/api/orders` | Create new order | Yes |
| GET | `/api/orders` | Get user's orders | Yes |
| GET | `/api/orders/:id` | Get order details | Yes |
| PUT | `/api/orders/:id/status` | Update order status | Admin |
| **Admin** | | | |
| POST | `/api/admin/products` | Create product | Admin |
| PUT | `/api/admin/products/:id` | Update product | Admin |
| DELETE | `/api/admin/products/:id` | Delete product | Admin |
| GET | `/api/admin/orders` | Get all orders | Admin |

### 4.2 Request/Response Examples

#### POST /api/auth/register
**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "name": "John Doe",
    "created_at": "2024-01-15T10:30:00Z"
  },
  "token": "jwt_token_here"
}
```

#### POST /api/auth/login
**Request:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "name": "John Doe"
  },
  "token": "jwt_token_here"
}
```

#### GET /api/products
**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Organic Olive Oil",
      "category": "Oils & Vinegars",
      "description": "Cold-pressed extra virgin olive oil...",
      "base_price": 8.99,
      "unit": "ml",
      "available_quantities": [50, 100, 250, 500],
      "image_url": "https://...",
      "sustainability_text": "Saved 85g CO2...",
      "co2_saved_grams": 85,
      "in_stock": true,
      "tags": ["organic", "italian", "cold-pressed"]
    }
  ],
  "total": 12
}
```

#### POST /api/orders
**Request:**
```json
{
  "delivery_option": "standard",
  "delivery_address": "123 Main St, City, State 12345",
  "items": [
    {
      "product_id": "uuid",
      "quantity": 2,
      "selected_unit": 250
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "order": {
    "id": "TP1234567890",
    "user_id": "uuid",
    "status": "confirmed",
    "total_price": 25.97,
    "delivery_fee": 4.99,
    "container_deposit": 0.50,
    "delivery_option": "standard",
    "estimated_delivery": "2024-01-20",
    "sustainability_impact": {
      "co2_saved": "170g",
      "plastic_reduced": "60g"
    },
    "items": [
      {
        "product_id": "uuid",
        "product_name": "Organic Olive Oil",
        "quantity": 2,
        "selected_unit": 250,
        "price_at_purchase": 17.98
      }
    ],
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

### 4.3 Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format",
    "details": {
      "field": "email",
      "issue": "must be a valid email address"
    }
  }
}
```

---

## 5. Folder Structure

### 5.1 Complete Project Structure

```
tiny-pantry-fullstack/
├── .gitignore
├── README.md
├── IMPLEMENTATION_PLAN.md
│
├── frontend/                          # React Frontend (Vercel)
│   ├── .env.example
│   ├── .env.local
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── README.md
│   ├── public/
│   │   └── favicon.ico
│   └── src/
│       ├── App.jsx                    # Main app component
│       ├── App.css
│       ├── main.jsx                   # Entry point
│       ├── index.css                  # Global styles
│       │
│       ├── api/                       # API service layer (NEW)
│       │   ├── index.js               # API exports
│       │   ├── auth.js                # Auth API calls
│       │   ├── products.js            # Products API calls
│       │   ├── cart.js                # Cart API calls
│       │   ├── orders.js              # Orders API calls
│       │   └── client.js              # Fetch client with interceptors
│       │
│       ├── components/                # Reusable UI components
│       │   ├── Button.jsx
│       │   ├── Button.css
│       │   ├── Header.jsx
│       │   ├── Header.css
│       │   ├── Input.jsx
│       │   ├── Input.css
│       │   ├── ProductCard.jsx
│       │   ├── ProductCard.css
│       │   └── SustainabilityDashboard.jsx
│       │   └── SustainabilityDashboard.css
│       │
│       ├── config/                    # Configuration (NEW)
│       │   └── constants.js           # App constants
│       │
│       ├── data/                      # Static data
│       │   └── mockData.js            # Mock data (for fallback/dev)
│       │
│       ├── hooks/                     # Custom hooks
│       │   ├── useApp.jsx             # Main app context
│       │   ├── useAuth.jsx            # Auth hook (NEW)
│       │   ├── useCart.jsx            # Cart hook (NEW)
│       │   └── useApi.js              # API hook (NEW)
│       │
│       ├── pages/                     # Page components
│       │   ├── Cart.jsx
│       │   ├── Cart.css
│       │   ├── Home.jsx
│       │   ├── Home.css
│       │   ├── Login.jsx
│       │   ├── Login.css
│       │   ├── OrderConfirmation.jsx
│       │   ├── OrderConfirmation.css
│       │   ├── OrderTracking.jsx
│       │   ├── OrderTracking.css
│       │   └── ProductDetail.jsx
│       │   └── ProductDetail.css
│       │
│       ├── utils/                     # Utility functions
│       │   ├── formatters.js          # Price, date formatters
│       │   ├── validators.js          # Form validators
│       │   └── storage.js             # LocalStorage utilities
│       │
│       └── assets/                    # Static assets
│           ├── hero.png
│           ├── react.svg
│           └── vite.svg
│
├── backend/                           # FastAPI Backend (Render)
│   ├── .env.example
│   ├── .env
│   ├── .gitignore
│   ├── requirements.txt
│   ├── README.md
│   │
│   ├── app/                           # Main application package
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app entry point
│   │   ├── config.py                  # Configuration settings
│   │   ├── database.py                # Supabase client
│   │   │
│   │   ├── api/                       # API routes
│   │   │   ├── __init__.py
│   │   │   ├── deps.py                # Dependencies (auth, etc.)
│   │   │   ├── auth.py                # Auth routes
│   │   │   ├── products.py            # Products routes
│   │   │   ├── cart.py                # Cart routes
│   │   │   └── orders.py              # Orders routes
│   │   │
│   │   ├── core/                      # Core functionality
│   │   │   ├── __init__.py
│   │   │   ├── security.py            # Password hashing, JWT
│   │   │   └── exceptions.py          # Custom exceptions
│   │   │
│   │   ├── models/                    # Pydantic models
│   │   │   ├── __init__.py
│   │   │   ├── user.py                # User schemas
│   │   │   ├── product.py             # Product schemas
│   │   │   ├── order.py               # Order schemas
│   │   │   └── cart.py                # Cart schemas
│   │   │
│   │   ├── services/                  # Business logic
│   │   │   ├── __init__.py
│   │   │   ├── auth.py                # Auth service
│   │   │   ├── products.py            # Products service
│   │   │   ├── orders.py              # Orders service
│   │   │   └── cart.py                # Cart service
│   │   │
│   │   └── utils/                     # Utilities
│   │       ├── __init__.py
│   │       └── helpers.py             # Helper functions
│   │
│   ├── tests/                         # Test files
│   │   ├── __init__.py
│   │   ├── test_auth.py
│   │   ├── test_products.py
│   │   └── test_orders.py
│   │
│   └── scripts/                       # Utility scripts
│       ├── seed_products.py           # Seed product data
│       └── create_tables.sql          # SQL schema
│
└── docs/                              # Documentation
    ├── api-reference.md               # API documentation
    ├── database-schema.md             # Database documentation
    └── deployment-guide.md            # Deployment instructions
```

---

## 6. Development Plan for Migration

### 6.1 Phase 1: Database Setup (Day 1)

**Tasks:**
1. Create Supabase project
2. Run SQL schema to create tables
3. Configure Row Level Security policies
4. Seed initial product data
5. Test database connections

**Deliverables:**
- Supabase project URL and API keys
- Populated products table with all 12 products
- Verified RLS policies

### 6.2 Phase 2: Backend API Development (Days 2-4)

**Day 2: Project Setup & Authentication**
- [ ] Restructure backend folder structure
- [ ] Update `requirements.txt` with all dependencies
- [ ] Create configuration management (`config.py`)
- [ ] Implement JWT authentication (`core/security.py`)
- [ ] Create user models and schemas (`models/user.py`)
- [ ] Build auth service (`services/auth.py`)
- [ ] Create auth routes (`api/auth.py`)
- [ ] Test registration and login endpoints

**Day 3: Products & Cart API**
- [ ] Create product models (`models/product.py`)
- [ ] Build product service (`services/products.py`)
- [ ] Create product routes with filtering (`api/products.py`)
- [ ] Create cart models (`models/cart.py`)
- [ ] Build cart service (`services/cart.py`)
- [ ] Create cart routes (`api/cart.py`)
- [ ] Test product listing and cart operations

**Day 4: Orders API & Integration**
- [ ] Create order models (`models/order.py`)
- [ ] Build order service (`services/orders.py`)
- [ ] Create order routes (`api/orders.py`)
- [ ] Implement order creation with items
- [ ] Add order tracking endpoints
- [ ] Test complete order flow
- [ ] Add error handling and validation

### 6.3 Phase 3: Frontend API Integration (Days 5-6)

**Day 5: API Service Layer**
- [ ] Create `api/client.js` with fetch interceptor
- [ ] Create `api/auth.js` for authentication calls
- [ ] Create `api/products.js` for product calls
- [ ] Create `api/cart.js` for cart calls
- [ ] Create `api/orders.js` for order calls
- [ ] Create `config/constants.js` for app constants
- [ ] Update `.env` with API URL configuration

**Day 6: Hook & Context Updates**
- [ ] Create `hooks/useAuth.js` for authentication state
- [ ] Create `hooks/useCart.js` for cart state with API sync
- [ ] Update `hooks/useApp.jsx` to use API services
- [ ] Add loading and error states
- [ ] Implement token storage and refresh logic

### 6.4 Phase 4: Page Component Updates (Days 7-8)

**Day 7: Auth & Product Pages**
- [ ] Update `pages/Login.jsx` to use API authentication
- [ ] Add proper error handling and feedback
- [ ] Update `pages/Home.jsx` to fetch products from API
- [ ] Add loading states and error boundaries
- [ ] Update `pages/ProductDetail.jsx` to fetch product details

**Day 8: Cart & Order Pages**
- [ ] Update `pages/Cart.jsx` to sync with backend cart
- [ ] Implement persistent cart across sessions
- [ ] Update checkout to create orders via API
- [ ] Update `pages/OrderConfirmation.jsx` with API data
- [ ] Update `pages/OrderTracking.jsx` to fetch orders

### 6.5 Phase 5: Testing & Polish (Day 9)

**Tasks:**
- [ ] Test complete user flow (register → browse → cart → checkout → track)
- [ ] Fix any bugs or edge cases
- [ ] Add loading spinners and skeleton loaders
- [ ] Improve error messages
- [ ] Test on different devices/browsers
- [ ] Performance optimization

### 6.6 Phase 6: Deployment (Day 10)

**Backend Deployment (Render):**
- [ ] Create Render account and project
- [ ] Configure environment variables
- [ ] Set up automatic deployments from GitHub
- [ ] Test deployed API endpoints

**Frontend Deployment (Vercel):**
- [ ] Create Vercel account and project
- [ ] Configure environment variables
- [ ] Set up automatic deployments from GitHub
- [ ] Test deployed frontend

**Final Testing:**
- [ ] Test full flow with deployed services
- [ ] Verify CORS configuration
- [ ] Test authentication persistence
- [ ] Document any known issues

---

## 7. Environment Variables

### 7.1 Frontend (.env)
```
VITE_API_URL=https://tiny-pantry-api.onrender.com/api
VITE_APP_NAME=Tiny Pantry
```

### 7.2 Backend (.env)
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-service-role-key
JWT_SECRET=your-jwt-secret-key
CORS_ORIGINS=https://tiny-pantry.vercel.app
ENVIRONMENT=production
```

---

## 8. Migration Checklist

### 8.1 Pre-Migration
- [ ] Backup existing mock data
- [ ] Document current functionality
- [ ] Set up Supabase project
- [ ] Create database tables

### 8.2 During Migration
- [ ] Implement backend API endpoints
- [ ] Create frontend API service layer
- [ ] Update components to use API
- [ ] Test each feature incrementally

### 8.3 Post-Migration
- [ ] Remove mock data dependencies
- [ ] Clean up unused code
- [ ] Update documentation
- [ ] Deploy to production

---

## 9. Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Supabase connection issues | High | Implement retry logic, fallback to local state |
| API rate limiting | Medium | Implement request queuing, caching |
| Authentication token expiration | Medium | Auto-refresh tokens, graceful re-login |
| CORS issues in production | High | Proper CORS configuration, proxy if needed |
| Data migration errors | Medium | Backup data, test migrations |

---

## 10. Success Criteria

1. **Functional Requirements:**
   - [ ] Users can register and login
   - [ ] Products are fetched from database
   - [ ] Cart persists across sessions
   - [ ] Orders are created and stored
   - [ ] Order tracking works correctly

2. **Non-Functional Requirements:**
   - [ ] Page load time < 3 seconds
   - [ ] API response time < 500ms
   - [ ] Mobile-responsive design maintained
   - [ ] Secure authentication implementation

3. **Deployment Requirements:**
   - [ ] Frontend deployed on Vercel
   - [ ] Backend deployed on Render
   - [ ] Database on Supabase
   - [ ] CI/CD pipeline working

---

*This implementation plan provides a comprehensive roadmap for converting Tiny Pantry from a React MVP to a full-stack application. Follow the phases sequentially for a smooth migration process.*