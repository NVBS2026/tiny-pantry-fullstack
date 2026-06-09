-- Tiny Pantry Supabase Database Schema
-- This schema creates all necessary tables for the Tiny Pantry application

-- Enable UUID extension for generating unique identifiers
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS TABLE
-- ============================================
-- Stores user account information
-- Note: If using Supabase Auth, user data is synced from auth.users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- ============================================
-- PRODUCTS TABLE
-- ============================================
-- Stores product inventory information
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    category VARCHAR(100),
    image_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    unit VARCHAR(10) DEFAULT 'g',
    available_quantities INTEGER[] DEFAULT '{50,100,250,500}',
    sustainability TEXT DEFAULT 'Saved 50g CO2 by buying only what you need',
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- ============================================
-- ORDERS TABLE
-- ============================================
-- Stores order header information
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    shipping_address TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- ============================================
-- ORDER_ITEMS TABLE
-- ============================================
-- Stores individual items within an order
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- ============================================
-- CONTAINER_RETURNS TABLE
-- ============================================
-- Tracks returned containers for sustainability program
CREATE TABLE IF NOT EXISTS container_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    container_type VARCHAR(100) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    return_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    processed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Products indexes
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at);
CREATE INDEX IF NOT EXISTS idx_products_tags ON products USING GIN(tags);

-- Orders indexes
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- Order items indexes
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

-- Container returns indexes
CREATE INDEX IF NOT EXISTS idx_container_returns_user_id ON container_returns(user_id);
CREATE INDEX IF NOT EXISTS idx_container_returns_order_id ON container_returns(order_id);
CREATE INDEX IF NOT EXISTS idx_container_returns_status ON container_returns(status);

-- ============================================
-- UPDATED_AT TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to users table
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to products table
CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to orders table
CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to container_returns table
CREATE TRIGGER update_container_returns_updated_at
    BEFORE UPDATE ON container_returns
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE container_returns ENABLE ROW LEVEL SECURITY;

-- Users: Users can only view and update their own data
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE
    USING (auth.uid() = id);

-- Products: Anyone can view active products
CREATE POLICY "Anyone can view active products" ON products
    FOR SELECT
    USING (is_active = TRUE);

-- Orders: Users can only view and create their own orders
CREATE POLICY "Users can view own orders" ON orders
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders" ON orders
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders" ON orders
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Order items: Users can view items from their own orders
CREATE POLICY "Users can view own order items" ON order_items
    FOR SELECT
    USING (
        order_id IN (
            SELECT id FROM orders WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create order items" ON order_items
    FOR INSERT
    WITH CHECK (
        order_id IN (
            SELECT id FROM orders WHERE user_id = auth.uid()
        )
    );

-- Container returns: Users can only view and manage their own returns
CREATE POLICY "Users can view own container returns" ON container_returns
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own container returns" ON container_returns
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own container returns" ON container_returns
    FOR UPDATE
    USING (auth.uid() = user_id);

-- ============================================
-- SAMPLE DATA (OPTIONAL - FOR DEVELOPMENT)
-- ============================================

-- Uncomment below to insert sample products
-- INSERT INTO products (name, description, price, stock_quantity, category, image_url, unit, available_quantities, sustainability, tags, is_active) VALUES
--     ('Organic Olive Oil', 'Cold-pressed extra virgin olive oil from sustainable Italian groves. Perfect for salads and light cooking.', 8.99, 100, 'Oils & Vinegars', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop', 'ml', '{50,100,250,500}', 'Saved 85g CO2 by buying only what you need', '{"organic","italian","cold-pressed"}', TRUE),
--     ('Raw Honey', 'Unprocessed raw honey from local beekeepers. Rich in enzymes and natural antioxidants.', 6.49, 150, 'Sweeteners', 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?q=80&w=1200&auto=format&fit=crop', 'g', '{50,100,200,500}', 'Saved 45g CO2 by buying only what you need', '{"raw","local","unprocessed"}', TRUE),
--     ('Quinoa', 'Premium white quinoa, pre-washed and ready to cook. High protein superfood from Bolivian farms.', 4.29, 200, 'Grains', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop', 'g', '{100,250,500,1000}', 'Saved 120g CO2 by buying only what you need', '{"protein","gluten-free","superfood"}', TRUE),
--     ('Almond Butter', 'Creamy almond butter made from roasted California almonds. No added sugar or oil.', 7.99, 80, 'Nut Butters', 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=400&fit=crop', 'g', '{50,100,200,400}', 'Saved 95g CO2 by buying only what you need', '{"protein","no-sugar","creamy"}', TRUE),
--     ('Coconut Milk', 'Rich and creamy coconut milk from sustainable Thai coconut farms. Perfect for curries and smoothies.', 3.99, 120, 'Dairy Alternatives', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop', 'ml', '{100,200,400,800}', 'Saved 65g CO2 by buying only what you need', '{"vegan","dairy-free","thai"}', TRUE);
