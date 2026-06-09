"""
Orders Module - Order management endpoints
Handles all order-related operations.
"""

import logging
from typing import List, Dict, Any, Optional

from services.order_service import OrderService

logger = logging.getLogger(__name__)

# Initialize order service
order_service = OrderService(use_service_role=True)


# ========== ORDER OPERATIONS ==========

def create_order(
    user_id: str,
    total_price: float,
    status: str = "Pending",
    notes: Optional[str] = None
) -> Dict[str, Any]:
    """
    Create a new order.
    
    Args:
        user_id: UUID of the user placing the order
        total_price: Total order price
        status: Order status (default: Pending)
        notes: Optional order notes
    
    Returns:
        Created order data
    """
    try:
        return order_service.create_order(
            user_id=user_id,
            total_price=total_price,
            status=status,
            notes=notes
        )
    except Exception as e:
        logger.error(f"Error creating order: {e}")
        return {}


def create_order_with_items(
    user_id: str,
    items: List[Dict[str, Any]],
    notes: Optional[str] = None
) -> Dict[str, Any]:
    """
    Create an order with multiple items.
    
    Args:
        user_id: UUID of the user
        items: List of dicts with product_id, quantity, unit_price
        notes: Optional order notes
    
    Returns:
        Created order with items, or error dict with 'error' key on failure
    """
    try:
        result = order_service.create_order_with_items(
            user_id=user_id,
            items=items,
            notes=notes
        )
        if result:
            return result
        else:
            logger.error("Order creation returned None")
            return {"error": "Order creation returned no result"}
    except Exception as e:
        logger.error(f"Error creating order with items: {e}")
        return {"error": str(e)}


def get_order(order_id: str) -> Optional[Dict[str, Any]]:
    """
    Get an order by ID.
    
    Args:
        order_id: UUID of the order
    
    Returns:
        Order data if found
    """
    try:
        return order_service.get_order_by_id(order_id)
    except Exception as e:
        logger.error(f"Error fetching order: {e}")
        return None


def get_order_with_items(order_id: str) -> Optional[Dict[str, Any]]:
    """
    Get an order with all its items.
    
    Args:
        order_id: UUID of the order
    
    Returns:
        Order data with items array
    """
    try:
        return order_service.get_order_with_items(order_id)
    except Exception as e:
        logger.error(f"Error fetching order with items: {e}")
        return None


def get_user_orders(
    user_id: str,
    limit: int = 50,
    offset: int = 0
) -> List[Dict[str, Any]]:
    """
    Get all orders for a user.
    
    Args:
        user_id: UUID of the user
        limit: Maximum number of orders
        offset: Number of orders to skip
    
    Returns:
        List of orders
    """
    try:
        return order_service.get_orders_by_user(user_id, limit=limit, offset=offset)
    except Exception as e:
        logger.error(f"Error fetching user orders: {e}")
        return []


def get_orders_by_status(status: str, limit: int = 100) -> List[Dict[str, Any]]:
    """
    Get orders by status.
    
    Args:
        status: Order status to filter by
        limit: Maximum number of orders
    
    Returns:
        List of orders with the specified status
    """
    try:
        return order_service.get_orders_by_status(status, limit=limit)
    except Exception as e:
        logger.error(f"Error fetching orders by status: {e}")
        return []


def update_order(
    order_id: str,
    updates: Dict[str, Any]
) -> Optional[Dict[str, Any]]:
    """
    Update an order.
    
    Args:
        order_id: UUID of the order
        updates: Fields to update
    
    Returns:
        Updated order data
    """
    try:
        return order_service.update_order(order_id, updates)
    except Exception as e:
        logger.error(f"Error updating order: {e}")
        return None


def update_order_status(order_id: str, status: str) -> Optional[Dict[str, Any]]:
    """
    Update order status.
    
    Args:
        order_id: UUID of the order
        status: New status
    
    Returns:
        Updated order data
    """
    try:
        return order_service.update_order_status(order_id, status)
    except Exception as e:
        logger.error(f"Error updating order status: {e}")
        return None


def cancel_order(order_id: str) -> Optional[Dict[str, Any]]:
    """
    Cancel an order.
    
    Args:
        order_id: UUID of the order
    
    Returns:
        Updated order data
    """
    try:
        return order_service.cancel_order(order_id)
    except Exception as e:
        logger.error(f"Error cancelling order: {e}")
        return None


def delete_order(order_id: str) -> bool:
    """
    Delete an order.
    
    Args:
        order_id: UUID of the order
    
    Returns:
        True if deleted successfully
    """
    try:
        return order_service.delete_order(order_id)
    except Exception as e:
        logger.error(f"Error deleting order: {e}")
        return False


def get_all_orders(limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
    """
    Get all orders with pagination.
    
    Args:
        limit: Maximum number of orders
        offset: Number of orders to skip
    
    Returns:
        List of orders
    """
    try:
        return order_service.get_all_orders(limit=limit, offset=offset)
    except Exception as e:
        logger.error(f"Error fetching all orders: {e}")
        return []


# ========== ORDER ITEMS OPERATIONS ==========

def create_order_item(
    order_id: str,
    product_id: str,
    quantity: int,
    unit_price: float
) -> Dict[str, Any]:
    """
    Create an order item.
    
    Args:
        order_id: UUID of the order
        product_id: UUID of the product
        quantity: Quantity ordered
        unit_price: Price per unit
    
    Returns:
        Created order item data
    """
    try:
        return order_service.create_order_item(
            order_id=order_id,
            product_id=product_id,
            quantity=quantity,
            unit_price=unit_price
        )
    except Exception as e:
        logger.error(f"Error creating order item: {e}")
        return {}


def get_order_items(order_id: str) -> List[Dict[str, Any]]:
    """
    Get all items for an order.
    
    Args:
        order_id: UUID of the order
    
    Returns:
        List of order items
    """
    try:
        return order_service.get_order_items(order_id)
    except Exception as e:
        logger.error(f"Error fetching order items: {e}")
        return []


def update_order_item(
    item_id: str,
    updates: Dict[str, Any]
) -> Optional[Dict[str, Any]]:
    """
    Update an order item.
    
    Args:
        item_id: UUID of the order item
        updates: Fields to update
    
    Returns:
        Updated order item data
    """
    try:
        return order_service.update_order_item(item_id, updates)
    except Exception as e:
        logger.error(f"Error updating order item: {e}")
        return None


def delete_order_item(item_id: str) -> bool:
    """
    Delete an order item.
    
    Args:
        item_id: UUID of the order item
    
    Returns:
        True if deleted successfully
    """
    try:
        return order_service.delete_order_item(item_id)
    except Exception as e:
        logger.error(f"Error deleting order item: {e}")
        return False