-- Migration: Add notes column to orders table
-- Date: 2024-01-XX
-- Description: Adds a TEXT column 'notes' to the orders table for storing order notes

-- Add the notes column if it doesn't exist
ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes TEXT;

-- Verify the column was added
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'orders' 
        AND column_name = 'notes'
    ) THEN
        RAISE NOTICE 'orders.notes column added successfully';
    ELSE
        RAISE EXCEPTION 'Failed to add orders.notes column';
    END IF;
END $$;

-- Log the migration
COMMENT ON COLUMN orders.notes IS 'Optional notes or special instructions for the order';