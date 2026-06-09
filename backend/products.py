"""
Products Module - Product management endpoints
Handles all product-related operations.
"""

import logging
from typing import List, Dict, Any, Optional

from services.product_service import ProductService

logger = logging.getLogger(__name__)

# Initialize product service
product_service = ProductService(use_service_role=True)


def get_products(
    limit: int = 100,
    offset: int = 0,
    category: Optional[str] = None,
    active_only: bool = True
) -> List[Dict[str, Any]]:
    """
    Get all products with optional filtering.
    
    Args:
        limit: Maximum number of products to return
        offset: Number of products to skip
        category: Filter by category
        active_only: Only return active products
    
    Returns:
        List of products
    """
    try:
        logger.info(f"get_products called: limit={limit}, offset={offset}, category={category}, active_only={active_only}")
        products = product_service.get_all_products(
            limit=limit,
            offset=offset,
            active_only=active_only,
            category=category
        )
        logger.info(f"get_products returning {len(products)} products")
        return products
    except Exception as e:
        logger.error(f"Error fetching products: {e}")
        return []


def get_product(product_id: str) -> Optional[Dict[str, Any]]:
    """
    Get a single product by ID.
    
    Args:
        product_id: UUID of the product
    
    Returns:
        Product data if found
    """
    try:
        return product_service.get_product_by_id(product_id)
    except Exception as e:
        logger.error(f"Error fetching product: {e}")
        return None


def create_product(
    name: str,
    price: float,
    stock_quantity: int = 0,
    description: Optional[str] = None,
    category: Optional[str] = None,
    image_url: Optional[str] = None,
    unit: str = "g",
    available_quantities: Optional[List[int]] = None,
    sustainability: str = "Saved 50g CO2 by buying only what you need",
    tags: Optional[List[str]] = None
) -> Dict[str, Any]:
    """
    Create a new product.
    
    Args:
        name: Product name
        price: Product price
        stock_quantity: Initial stock quantity
        description: Product description
        category: Product category
        image_url: URL to product image
        unit: Unit of measurement (g, ml, etc.)
        available_quantities: Available quantity options
        sustainability: Sustainability message
        tags: Product tags for searching
    
    Returns:
        Created product data
    """
    try:
        return product_service.create_product(
            name=name,
            price=price,
            stock_quantity=stock_quantity,
            description=description,
            category=category,
            image_url=image_url,
            unit=unit,
            available_quantities=available_quantities,
            sustainability=sustainability,
            tags=tags
        )
    except Exception as e:
        logger.error(f"Error creating product: {e}")
        return {}


def update_product(
    product_id: str,
    updates: Dict[str, Any]
) -> Optional[Dict[str, Any]]:
    """
    Update a product.
    
    Args:
        product_id: UUID of the product
        updates: Fields to update
    
    Returns:
        Updated product data
    """
    try:
        return product_service.update_product(product_id, updates)
    except Exception as e:
        logger.error(f"Error updating product: {e}")
        return None


def delete_product(product_id: str) -> bool:
    """
    Soft delete a product (mark as inactive).
    
    Args:
        product_id: UUID of the product
    
    Returns:
        True if deleted successfully
    """
    try:
        return product_service.delete_product(product_id)
    except Exception as e:
        logger.error(f"Error deleting product: {e}")
        return False


def search_products(search_term: str, limit: int = 20) -> List[Dict[str, Any]]:
    """
    Search products by name or description.
    
    Args:
        search_term: Term to search for
        limit: Maximum number of results
    
    Returns:
        List of matching products
    """
    try:
        return product_service.search_products(search_term, limit)
    except Exception as e:
        logger.error(f"Error searching products: {e}")
        return []


def get_products_by_category(category: str, limit: int = 50) -> List[Dict[str, Any]]:
    """
    Get products by category.
    
    Args:
        category: Category name
        limit: Maximum number of results
    
    Returns:
        List of products in the category
    """
    try:
        return product_service.get_products_by_category(category, limit)
    except Exception as e:
        logger.error(f"Error fetching products by category: {e}")
        return []


def update_product_stock(product_id: str, quantity_change: int) -> Optional[Dict[str, Any]]:
    """
    Update product stock quantity.
    
    Args:
        product_id: UUID of the product
        quantity_change: Amount to add (positive) or subtract (negative)
    
    Returns:
        Updated product data
    """
    try:
        return product_service.update_stock(product_id, quantity_change)
    except Exception as e:
        logger.error(f"Error updating product stock: {e}")
        return None


def get_low_stock_products(threshold: int = 10) -> List[Dict[str, Any]]:
    """
    Get products with low stock.
    
    Args:
        threshold: Stock quantity threshold
    
    Returns:
        List of products with stock below threshold
    """
    try:
        return product_service.get_low_stock_products(threshold)
    except Exception as e:
        logger.error(f"Error fetching low stock products: {e}")
        return []