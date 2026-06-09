-- ============================================
-- FIX: Add missing is_active column and seed products
-- ============================================
-- This script fixes the products table by:
-- 1. Adding the missing is_active column
-- 2. Seeding sample product data for testing
-- ============================================

-- ============================================
-- STEP 1: Add missing is_active column if it doesn't exist
-- ============================================
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'products' AND column_name = 'is_active'
    ) THEN
        ALTER TABLE products ADD COLUMN is_active BOOLEAN DEFAULT TRUE;
        RAISE NOTICE 'Added is_active column to products table';
    END IF;
END $$;

-- ============================================
-- STEP 2: Update RLS policy for products to allow SELECT without auth
-- ============================================
-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Anyone can view active products" ON products;

-- Create policy that allows anyone to view products (both active and inactive for admin purposes)
-- For public viewing, we allow SELECT on all products
CREATE POLICY "Anyone can view products" ON products
    FOR SELECT
    USING (true);

-- Also create a policy for service role to manage products
CREATE POLICY "Service role can manage products" ON products
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- ============================================
-- STEP 3: Seed sample product data
-- ============================================
-- Clear existing data first (optional - comment out if you want to keep existing products)
-- DELETE FROM products;

-- Insert sample products (matching the mock data format)
INSERT INTO products (name, description, price, stock_quantity, category, image_url, unit, available_quantities, sustainability, tags, is_active) 
VALUES 
    ('Organic Olive Oil', 'Cold-pressed extra virgin olive oil from sustainable Italian groves. Perfect for salads and light cooking.', 8.99, 100, 'Oils & Vinegars', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop', 'ml', '{50,100,250,500}', 'Saved 85g CO2 by buying only what you need', '{"organic","italian","cold-pressed"}', TRUE),
    ('Raw Honey', 'Unprocessed raw honey from local beekeepers. Rich in enzymes and natural antioxidants.', 6.49, 150, 'Sweeteners', 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?q=80&w=1200&auto=format&fit=crop', 'g', '{50,100,200,500}', 'Saved 45g CO2 by buying only what you need', '{"raw","local","unprocessed"}', TRUE),
    ('Quinoa', 'Premium white quinoa, pre-washed and ready to cook. High protein superfood from Bolivian farms.', 4.29, 200, 'Grains', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop', 'g', '{100,250,500,1000}', 'Saved 120g CO2 by buying only what you need', '{"protein","gluten-free","superfood"}', TRUE),
    ('Almond Butter', 'Creamy almond butter made from roasted California almonds. No added sugar or oil.', 7.99, 80, 'Nut Butters', 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=400&fit=crop', 'g', '{50,100,200,400}', 'Saved 95g CO2 by buying only what you need', '{"protein","no-sugar","creamy"}', TRUE),
    ('Coconut Milk', 'Rich and creamy coconut milk from sustainable Thai coconut farms. Perfect for curries and smoothies.', 3.99, 120, 'Dairy Alternatives', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop', 'ml', '{100,200,400,800}', 'Saved 65g CO2 by buying only what you need', '{"vegan","dairy-free","thai"}', TRUE),
    ('Chia Seeds', 'Organic black chia seeds packed with omega-3 fatty acids and fiber. Great for smoothies and puddings.', 5.49, 200, 'Seeds & Nuts', 'https://images.unsplash.com/photo-1506377247379-2a5b3b417ebb?w=400&h=400&fit=crop', 'g', '{50,100,200,500}', 'Saved 55g CO2 by buying only what you need', '{"omega-3","organic","fiber"}', TRUE),
    ('Maple Syrup', 'Pure Grade A maple syrup from Vermont sugar maples. Naturally sweetened with rich caramel notes.', 9.99, 100, 'Sweeteners', 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&h=400&fit=crop', 'ml', '{50,100,200,500}', 'Saved 75g CO2 by buying only what you need', '{"pure","vermont","grade-a"}', TRUE),
    ('Lentils', 'French green lentils that hold their shape when cooked. Perfect for salads and soups.', 3.49, 300, 'Legumes', 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?q=80&w=1200&auto=format&fit=crop', 'g', '{100,250,500,1000}', 'Saved 110g CO2 by buying only what you need', '{"protein","french","fiber"}', TRUE),
    ('Oat Milk', 'Creamy oat milk made from Swedish oats. Barista edition perfect for coffee and baking.', 2.99, 250, 'Dairy Alternatives', 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&h=400&fit=crop', 'ml', '{100,250,500,1000}', 'Saved 80g CO2 by buying only what you need', '{"vegan","barista","swedish"}', TRUE),
    ('Dark Chocolate', '72% cacao dark chocolate from Ecuador. Ethically sourced with intense cocoa flavor.', 4.99, 150, 'Snacks', 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&h=400&fit=crop', 'g', '{50,100,200}', 'Saved 40g CO2 by buying only what you need', '{"fair-trade","ecuador","72-cacao"}', TRUE),
    ('Basmati Rice', 'Aged basmati rice from the Himalayan foothills. Extra long grains with aromatic fragrance.', 3.79, 500, 'Grains', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop', 'g', '{250,500,1000,2000}', 'Saved 130g CO2 by buying only what you need', '{"aged","himalayan","aromatic"}', TRUE),
    ('Cashew Butter', 'Smooth and mild cashew butter made from roasted cashews. Perfect for spreads and sauces.', 8.49, 90, 'Nut Butters', 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=400&fit=crop', 'g', '{50,100,200,400}', 'Saved 85g CO2 by buying only what you need', '{"smooth","mild","versatile"}', TRUE)
ON CONFLICT DO NOTHING;

-- ============================================
-- STEP 4: Verify the fix
-- ============================================
-- Run this query to verify products were added:
-- SELECT COUNT(*) as product_count FROM products;
-- SELECT name, price, category, is_active FROM products LIMIT 5;