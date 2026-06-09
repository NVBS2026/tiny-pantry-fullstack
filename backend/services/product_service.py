"""
Product Service - CRUD operations for products table
Handles all product-related database operations.
"""

from typing import Optional, List, Dict, Any
from datetime import datetime
import logging

from services.supabase_service import SupabaseService

logger = logging.getLogger(__name__)


class ProductService:
    """Service class for product database operations."""
    
    TABLE_NAME = "products"
    
    def __init__(self, use_service_role: bool = True):
        """
        Initialize ProductService.
        
        Args:
            use_service_role: If True, use service role client (bypasses RLS)
        """
        self.supabase_service = SupabaseService()
        self.client = self.supabase_service.get_client(use_service_role)
    
    def create_product(
        self,
        name: str,
        price: float,
        stock_quantity: int = 0,
        description: Optional[str] = None,
        category: Optional[str] = None,
        image_url: Optional[str] = None,
        is_active: bool = True,
        id: Optional[str] = None,
        unit: str = "g",
        available_quantities: List[int] = None,
        sustainability: str = "Saved 50g CO2 by buying only what you need",
        tags: List[str] = None
    ) -> Dict[str, Any]:
        """
        Create a new product.
        
        Args:
            name: Product name
            price: Product price
            stock_quantity: Available stock quantity
            description: Product description
            category: Product category
            image_url: URL to product image
            is_active: Whether the product is active
            id: Optional UUID for the product
        
        Returns:
            Created product data
        """
        try:
            product_data = {
                "name": name,
                "price": price,
                "stock_quantity": stock_quantity,
                "description": description,
                "category": category,
                "image_url": image_url,
                "is_active": is_active,
                "unit": unit,
                "available_quantities": available_quantities if available_quantities else [50, 100, 250, 500],
                "sustainability": sustainability,
                "tags": tags if tags else []
            }
            
            if id:
                product_data["id"] = id
            
            result = self.client.table(self.TABLE_NAME).insert(product_data).execute()
            
            if result.data:
                logger.info(f"Product created successfully: {name}")
                return result.data[0]
            else:
                logger.error(f"Failed to create product: {name}")
                return {}
                
        except Exception as e:
            logger.error(f"Error creating product: {e}")
            raise
    
    def get_product_by_id(self, product_id: str) -> Optional[Dict[str, Any]]:
        """
        Get product by ID.
        
        Args:
            product_id: UUID of the product
        
        Returns:
            Product data or None if not found
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("id", product_id)
                .execute()
            )
            
            if result.data and len(result.data) > 0:
                return result.data[0]
            return None
            
        except Exception as e:
            logger.error(f"Error fetching product by ID: {e}")
            return None
    
    def get_all_products(
        self,
        limit: int = 100,
        offset: int = 0,
        active_only: bool = True,
        category: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Get all products with optional filtering and pagination.
        
        Args:
            limit: Maximum number of products to return
            offset: Number of products to skip
            active_only: If True, only return active products
            category: Filter by category
        
        Returns:
            List of products
        """
        try:
            query = self.client.table(self.TABLE_NAME).select("*", count="exact")
            
            if active_only:
                query = query.eq("is_active", True)
            
            if category:
                query = query.eq("category", category)
            
            result = (
                query
                .range(offset, offset + limit - 1)
                .order("name", desc=False)
                .execute()
            )
            
            # Log the number of products returned
            products = result.data if result.data else []
            total_count = result.count if result.count is not None else len(products)
            logger.info(f"Fetched {len(products)} products (total in table: {total_count}), active_only={active_only}, category={category}")
            
            if len(products) == 0:
                logger.warning("No products found in database. Run backend/sql/seed_products.sql to add the is_active column and sample products.")
            
            return products
            
        except Exception as e:
            error_str = str(e)
            # Check if this is the is_active column error
            if "is_active" in error_str and "does not exist" in error_str:
                logger.warning("is_active column not found in products table. Attempting to fetch without active_only filter...")
                # Retry without the is_active filter
                try:
                    query = self.client.table(self.TABLE_NAME).select("*", count="exact")
                    if category:
                        query = query.eq("category", category)
                    
                    result = (
                        query
                        .range(offset, offset + limit - 1)
                        .order("name", desc=False)
                        .execute()
                    )
                    
                    products = result.data if result.data else []
                    total_count = result.count if result.count is not None else len(products)
                    logger.info(f"Fetched {len(products)} products (total in table: {total_count}) without is_active filter")
                    
                    if len(products) == 0:
                        logger.warning("No products found in database. Run backend/sql/seed_products.sql to add sample products.")
                    
                    return products
                except Exception as retry_error:
                    logger.error(f"Retry also failed: {retry_error}")
                    return []
            
            logger.error(f"Error fetching products: {e}")
            # Log the full error details for debugging
            logger.error(f"Error details: {str(e)}")
            return []
    
    def update_product(
        self,
        product_id: str,
        updates: Dict[str, Any]
    ) -> Optional[Dict[str, Any]]:
        """
        Update product information.
        
        Args:
            product_id: UUID of the product to update
            updates: Dictionary of fields to update
        
        Returns:
            Updated product data or None if not found
        """
        try:
            # Remove any fields that shouldn't be updated directly
            safe_updates = {k: v for k, v in updates.items() 
                          if k not in ['id', 'created_at']}
            
            result = (
                self.client.table(self.TABLE_NAME)
                .update(safe_updates)
                .eq("id", product_id)
                .execute()
            )
            
            if result.data and len(result.data) > 0:
                logger.info(f"Product updated successfully: {product_id}")
                return result.data[0]
            return None
            
        except Exception as e:
            logger.error(f"Error updating product: {e}")
            raise
    
    def delete_product(self, product_id: str) -> bool:
        """
        Delete a product (soft delete by setting is_active to False).
        
        Args:
            product_id: UUID of the product to delete
        
        Returns:
            True if deleted successfully, False otherwise
        """
        try:
            # Soft delete - just mark as inactive
            result = (
                self.client.table(self.TABLE_NAME)
                .update({"is_active": False})
                .eq("id", product_id)
                .execute()
            )
            
            if result.data is not None:
                logger.info(f"Product soft-deleted successfully: {product_id}")
                return True
            return False
            
        except Exception as e:
            logger.error(f"Error deleting product: {e}")
            return False
    
    def hard_delete_product(self, product_id: str) -> bool:
        """
        Permanently delete a product from the database.
        
        Args:
            product_id: UUID of the product to delete
        
        Returns:
            True if deleted successfully, False otherwise
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .delete()
                .eq("id", product_id)
                .execute()
            )
            
            if result.data is not None:
                logger.info(f"Product hard-deleted successfully: {product_id}")
                return True
            return False
            
        except Exception as e:
            logger.error(f"Error hard-deleting product: {e}")
            return False
    
    def update_stock(
        self,
        product_id: str,
        quantity_change: int
    ) -> Optional[Dict[str, Any]]:
        """
        Update product stock quantity.
        
        Args:
            product_id: UUID of the product
            quantity_change: Amount to add (positive) or subtract (negative)
        
        Returns:
            Updated product data or None if not found
        """
        try:
            # First get current stock
            product = self.get_product_by_id(product_id)
            if not product:
                return None
            
            new_quantity = product["stock_quantity"] + quantity_change
            if new_quantity < 0:
                raise ValueError("Cannot reduce stock below zero")
            
            return self.update_product(product_id, {"stock_quantity": new_quantity})
            
        except Exception as e:
            logger.error(f"Error updating stock: {e}")
            raise
    
    def search_products(
        self,
        search_term: str,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """
        Search products by name or description.
        
        Args:
            search_term: Term to search for
            limit: Maximum number of results
        
        Returns:
            List of matching products
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("is_active", True)
                .or_(f"name.ilike.%{search_term}%,description.ilike.%{search_term}%")
                .limit(limit)
                .execute()
            )
            
            return result.data if result.data else []
            
        except Exception as e:
            logger.error(f"Error searching products: {e}")
            return []
    
    def get_products_by_category(
        self,
        category: str,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """
        Get products by category.
        
        Args:
            category: Category name
            limit: Maximum number of results
        
        Returns:
            List of products in the category
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("category", category)
                .eq("is_active", True)
                .limit(limit)
                .order("name", desc=False)
                .execute()
            )
            
            return result.data if result.data else []
            
        except Exception as e:
            logger.error(f"Error fetching products by category: {e}")
            return []
    
    def get_low_stock_products(
        self,
        threshold: int = 10
    ) -> List[Dict[str, Any]]:
        """
        Get products with low stock.
        
        Args:
            threshold: Stock quantity threshold
        
        Returns:
            List of products with stock below threshold
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("is_active", True)
                .lt("stock_quantity", threshold)
                .order("stock_quantity", desc=False)
                .execute()
            )
            
            return result.data if result.data else []
            
        except Exception as e:
            logger.error(f"Error fetching low stock products: {e}")
            return []