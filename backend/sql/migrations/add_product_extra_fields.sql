-- Migration: Add extra product fields for frontend compatibility
-- These fields support the detailed product display in the Tiny Pantry frontend

-- Add new columns to products table
ALTER TABLE products
ADD COLUMN IF NOT EXISTS unit VARCHAR(10) DEFAULT 'g'::VARCHAR,
ADD COLUMN IF NOT EXISTS available_quantities INTEGER[] DEFAULT '{50,100,250,500}'::INTEGER[],
ADD COLUMN IF NOT EXISTS sustainability TEXT DEFAULT 'Saved 50g CO2 by buying only what you need'::TEXT,
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}'::TEXT[];

-- Update existing products with default values (if any exist)
UPDATE products 
SET 
    unit = COALESCE(unit, 'g'),
    available_quantities = COALESCE(available_quantities, '{50,100,250,500}'),
    sustainability = COALESCE(sustainability, 'Saved 50g CO2 by buying only what you need'),
    tags = COALESCE(tags, '{}')
WHERE unit IS NULL OR available_quantities IS NULL OR sustainability IS NULL;

-- Create index on tags for better search performance
CREATE INDEX IF NOT EXISTS idx_products_tags ON products USING GIN(tags);