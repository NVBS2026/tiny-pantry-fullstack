# Product Loading Fix Guide

## Root Cause Analysis

After investigating the complete product loading flow, I identified the following issues:

### Issue 1: Missing `is_active` Column in Products Table
**Error:** `column products.is_active does not exist`

The backend code filters products by `is_active` column, but this column was not present in the Supabase database. This caused the query to fail with a 400 Bad Request error.

**Solution:** Run the SQL migration script to add the missing column.

### Issue 2: Empty Products Table
The Supabase `products` table had no data, so even if the query succeeded, there would be no products to display.

**Solution:** Run the seed script to populate the table with sample products.

### Issue 3: RLS Policy for Products
The existing RLS policy `"Anyone can view active products"` uses `is_active = TRUE` in the USING clause, which would fail if the column doesn't exist.

**Solution:** Update the RLS policy to allow SELECT on products.

## Files Modified

1. **`backend/sql/seed_products.sql`** (NEW)
   - Adds missing `is_active` column
   - Updates RLS policies for products table
   - Seeds 12 sample products

2. **`backend/services/product_service.py`**
   - Added logging for product counts
   - Added `count="exact"` to get accurate total count
   - Added warning when no products found

3. **`backend/products.py`**
   - Added logging for API endpoint calls
   - Logs parameters and return counts

4. **`frontend/src/services/api.js`**
   - Added console logging for product fetch
   - Logs endpoint, count, and sample data

5. **`frontend/src/hooks/useApp.jsx`**
   - Added detailed console logging for product transformation
   - Logs raw API response and transformed data

## How to Apply the Fix

### Step 1: Run the SQL Migration

Execute the following SQL script in your Supabase SQL Editor:

```sql
-- Copy the contents of backend/sql/seed_products.sql
```

Or run it directly:

1. Go to Supabase Dashboard → SQL Editor
2. Copy and paste the contents of `backend/sql/seed_products.sql`
3. Click "Run"

### Step 2: Restart the Backend Server

```bash
cd backend
# Stop the running server (Ctrl+C)
# Restart
python -m uvicorn app:app --reload --port 8000
```

### Step 3: Verify the Fix

1. Check backend logs for:
   ```
   INFO:services.product_service:Fetched X products (total in table: X), active_only=True, category=None
   ```

2. Open browser console (F12) and look for:
   ```
   [useApp] Fetching products from API...
   [useApp] Raw API response: X products
   [useApp] Transformed products: X
   ```

3. Refresh the Home page - you should see 12 products displayed

## Verification Commands

### Test Backend Directly

```bash
cd backend
python -c "from services.product_service import ProductService; ps = ProductService(use_service_role=True); products = ps.get_all_products(); print(f'Products found: {len(products)}')"
```

### Test API Endpoint

```bash
curl http://localhost:8000/products
```

### Check Database

```sql
-- In Supabase SQL Editor
SELECT COUNT(*) as product_count FROM products;
SELECT name, price, category, is_active FROM products LIMIT 5;
```

## Field Mapping Verification

The frontend expects these fields from the API:

| Frontend Field | API Field | Database Column |
|---------------|-----------|-----------------|
| `id` | `id` | `id` |
| `name` | `name` | `name` |
| `category` | `category` | `category` |
| `description` | `description` | `description` |
| `basePrice` | `price` | `price` |
| `unit` | `unit` | `unit` |
| `availableQuantities` | `available_quantities` | `available_quantities` |
| `image` | `image_url` | `image_url` |
| `sustainability` | `sustainability` | `sustainability` |
| `inStock` | computed from `stock_quantity` | `stock_quantity` |
| `tags` | `tags` | `tags` |

The transformation in `useApp.jsx` handles all these mappings correctly.

## Filtering Logic Verification

The Home page filtering logic in `frontend/src/pages/Home.jsx` is correct:

1. **Search filter**: Matches against `name`, `description`, and `tags`
2. **Category filter**: Matches against `category` field
3. **Default state**: `searchQuery = ''` and `selectedCategory = 'All'` - shows all products

No issues found with the filtering logic that would hide products.

## Summary

The root cause was:
1. **Missing `is_active` column** - caused query to fail with 400 error
2. **Empty products table** - no data to display

After running the SQL migration script, the products table will have:
- The required `is_active` column
- 12 sample products with all required fields
- Proper RLS policies for public viewing

The logging additions will help diagnose any future issues by showing:
- Number of products returned from Supabase
- API response payload details
- Frontend received data and transformation results