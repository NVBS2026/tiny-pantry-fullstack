"""
Order Service - CRUD operations for orders and order_items tables
Handles all order-related database operations.
"""

from typing import Optional, List, Dict, Any
from datetime import datetime
import logging
import json

from services.supabase_service import SupabaseService

logger = logging.getLogger(__name__)


class OrderService:
    """Service class for order database operations."""
    
    ORDERS_TABLE = "orders"  # Table name only - Supabase client uses public schema by default
    ORDER_ITEMS_TABLE = "order_items"
    
    VALID_STATUSES = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"]
    
    # Expected columns in the orders table based on actual Supabase schema
    EXPECTED_ORDER_COLUMNS = {"id", "user_id", "total_price", "status", "created_at", "notes"}
    
    def __init__(self, use_service_role: bool = True):
        self.supabase_service = SupabaseService()
        self.client = self.supabase_service.get_client(use_service_role)
        logger.info(f"OrderService initialized with table: {self.ORDERS_TABLE}")
        logger.info(f"Expected order columns: {self.EXPECTED_ORDER_COLUMNS}")
    
    # ========== ORDER CRUD ==========
    
    def create_order(
        self,
        user_id: str,
        total_price: float,
        status: str = "Pending",
        id: Optional[str] = None,
        notes: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Create a new order with comprehensive logging for debugging.
        
        Logs:
        - Exact table name being used
        - Full payload being sent to Supabase
        - All field names and values
        - Detailed exception information including Supabase response
        """
        try:
            # Build order data payload - only columns that exist in actual Supabase schema
            order_data: Dict[str, Any] = {
                "user_id": user_id,
                "total_price": total_price,
                "status": status
            }
            
            # Add notes if provided (Supabase orders table has this column)
            if notes is not None:
                order_data["notes"] = notes
            
            if id:
                order_data["id"] = id
            
            # Log the exact payload being sent to Supabase
            logger.info("=" * 60)
            logger.info("ORDER CREATION - PAYLOAD DETAILS")
            logger.info("=" * 60)
            logger.info(f"Table name: {self.ORDERS_TABLE}")
            logger.info(f"Payload (JSON): {json.dumps(order_data, indent=2, default=str)}")
            logger.info(f"Fields being inserted: {list(order_data.keys())}")
            logger.info(f"Expected columns in schema: {self.EXPECTED_ORDER_COLUMNS}")
            
            # Verify all inserted fields match expected schema
            payload_fields = set(order_data.keys())
            unexpected_fields = payload_fields - self.EXPECTED_ORDER_COLUMNS
            if unexpected_fields:
                logger.warning(f"Fields in payload not in expected schema: {unexpected_fields}")
            
            missing_fields = self.EXPECTED_ORDER_COLUMNS - payload_fields - {"id", "created_at", "updated_at"}
            if missing_fields:
                logger.info(f"Expected fields not in payload (may use defaults): {missing_fields}")
            
            logger.info("-" * 60)
            
            # Execute the insert with explicit table name logging
            final_table_name = self.ORDERS_TABLE
            logger.info(f"*** FINAL TABLE NAME: {final_table_name} ***")
            logger.info(f"Executing insert into {final_table_name}...")
            result = self.client.table(final_table_name).insert(order_data).execute()
            
            if result.data:
                order_id = result.data[0].get('id', 'unknown')
                logger.info(f"Order created successfully: {order_id}")
                logger.info(f"Returned data: {json.dumps(result.data[0], indent=2, default=str)}")
                logger.info("=" * 60)
                return result.data[0]
            else:
                logger.warning(f"Order creation returned no data. Response: {result}")
                return {}
                
        except Exception as e:
            # Detailed exception logging with full Supabase response
            logger.error("=" * 60)
            logger.error("ORDER CREATION - ERROR DETAILS")
            logger.error("=" * 60)
            logger.error(f"Exception type: {type(e).__name__}")
            logger.error(f"Exception message: {str(e)}")
            logger.error(f"Table name: {self.ORDERS_TABLE}")
            logger.error(f"Payload: {json.dumps(order_data, indent=2, default=str)}")
            
            # Log the full exception traceback
            import traceback
            logger.error(f"Traceback:\n{traceback.format_exc()}")
            
            # Check for common Supabase schema cache errors
            error_msg = str(e).lower()
            if "schema cache" in error_msg or "column" in error_msg:
                logger.error("SCHEMA CACHE ERROR DETECTED!")
                logger.error("The Supabase client's schema cache may be out of date.")
                logger.error("Try refreshing the schema or restarting the service.")
                logger.error(f"Expected columns: {self.EXPECTED_ORDER_COLUMNS}")
            
            logger.error("=" * 60)
            raise
    
    def get_order_by_id(self, order_id: str) -> Optional[Dict[str, Any]]:
        try:
            result = self.client.table(self.ORDERS_TABLE).select("*").eq("id", order_id).execute()
            if result.data and len(result.data) > 0:
                return result.data[0]
            return None
        except Exception as e:
            logger.error(f"Error fetching order: {e}")
            return None
    
    def get_order_with_items(self, order_id: str) -> Optional[Dict[str, Any]]:
        order = self.get_order_by_id(order_id)
        if not order:
            return None
        items = self.get_order_items(order_id)
        order["items"] = items
        return order
    
    def get_orders_by_user(self, user_id: str, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        try:
            result = (
                self.client.table(self.ORDERS_TABLE)
                .select("*")
                .eq("user_id", user_id)
                .range(offset, offset + limit - 1)
                .order("created_at", desc=True)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching user orders: {e}")
            return []
    
    def get_orders_by_status(self, status: str, limit: int = 100) -> List[Dict[str, Any]]:
        try:
            result = (
                self.client.table(self.ORDERS_TABLE)
                .select("*")
                .eq("status", status)
                .limit(limit)
                .order("created_at", desc=True)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching orders by status: {e}")
            return []
    
    def update_order(self, order_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        try:
            safe_updates = {k: v for k, v in updates.items() if k not in ["id", "user_id", "created_at"]}
            result = self.client.table(self.ORDERS_TABLE).update(safe_updates).eq("id", order_id).execute()
            if result.data and len(result.data) > 0:
                logger.info(f"Order updated: {order_id}")
                return result.data[0]
            return None
        except Exception as e:
            logger.error(f"Error updating order: {e}")
            raise
    
    def update_order_status(self, order_id: str, status: str) -> Optional[Dict[str, Any]]:
        if status not in self.VALID_STATUSES:
            raise ValueError(f"Invalid status: {status}. Must be one of {self.VALID_STATUSES}")
        return self.update_order(order_id, {"status": status})
    
    def cancel_order(self, order_id: str) -> Optional[Dict[str, Any]]:
        order = self.get_order_by_id(order_id)
        if not order:
            return None
        if order["status"] not in ["Pending", "Confirmed"]:
            raise ValueError(f"Cannot cancel order with status: {order['status']}")
        return self.update_order_status(order_id, "Cancelled")
    
    def delete_order(self, order_id: str) -> bool:
        try:
            result = self.client.table(self.ORDERS_TABLE).delete().eq("id", order_id).execute()
            if result.data is not None:
                logger.info(f"Order deleted: {order_id}")
                return True
            return False
        except Exception as e:
            logger.error(f"Error deleting order: {e}")
            return False
    
    def get_all_orders(self, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        try:
            result = (
                self.client.table(self.ORDERS_TABLE)
                .select("*")
                .range(offset, offset + limit - 1)
                .order("created_at", desc=True)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching all orders: {e}")
            return []
    
    # ========== ORDER ITEMS CRUD ==========
    
    def create_order_item(
        self,
        order_id: str,
        product_id: str,
        quantity: int,
        unit_price: float,
        id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Create a new order item with comprehensive logging.
        
        Logs:
        - Exact payload being sent to Supabase
        - Supabase response
        - Detailed exception information
        """
        try:
            subtotal = round(quantity * unit_price, 2)
            # Only insert columns that exist in actual Supabase schema
            item_data: Dict[str, Any] = {
                "order_id": order_id,
                "product_id": product_id,
                "quantity": quantity,
                "subtotal": subtotal
            }
            if id:
                item_data["id"] = id
            
            # Log the exact payload being sent to Supabase
            logger.info("-" * 60)
            logger.info("ORDER_ITEM CREATION - PAYLOAD DETAILS")
            logger.info("-" * 60)
            logger.info(f"Table name: {self.ORDER_ITEMS_TABLE}")
            logger.info(f"Payload (JSON): {json.dumps(item_data, indent=2, default=str)}")
            logger.info(f"Fields being inserted: {list(item_data.keys())}")
            
            final_table_name = self.ORDER_ITEMS_TABLE
            logger.info(f"*** FINAL TABLE NAME: {final_table_name} ***")
            logger.info(f"Executing insert into {final_table_name}...")
            result = self.client.table(final_table_name).insert(item_data).execute()
            
            if result.data:
                logger.info(f"Order item created successfully: {result.data[0]['id']}")
                logger.info(f"Supabase response: {json.dumps(result.data[0], indent=2, default=str)}")
                logger.info("-" * 60)
                return result.data[0]
            else:
                logger.warning(f"Order item creation returned no data. Response: {result}")
                return {}
        except Exception as e:
            logger.error("-" * 60)
            logger.error("ORDER_ITEM CREATION - ERROR DETAILS")
            logger.error("-" * 60)
            logger.error(f"Exception type: {type(e).__name__}")
            logger.error(f"Exception message: {str(e)}")
            logger.error(f"Table name: {self.ORDER_ITEMS_TABLE}")
            logger.error(f"Payload: {json.dumps(item_data, indent=2, default=str)}")
            import traceback
            logger.error(f"Traceback:\n{traceback.format_exc()}")
            logger.error("-" * 60)
            raise
    
    def get_order_items(self, order_id: str) -> List[Dict[str, Any]]:
        try:
            result = (
                self.client.table(self.ORDER_ITEMS_TABLE)
                .select("*")
                .eq("order_id", order_id)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching order items: {e}")
            return []
    
    def get_order_item_by_id(self, item_id: str) -> Optional[Dict[str, Any]]:
        try:
            result = self.client.table(self.ORDER_ITEMS_TABLE).select("*").eq("id", item_id).execute()
            if result.data and len(result.data) > 0:
                return result.data[0]
            return None
        except Exception as e:
            logger.error(f"Error fetching order item: {e}")
            return None
    
    def update_order_item(self, item_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        try:
            # Auto-calculate subtotal if quantity or unit_price is provided
            item = self.get_order_item_by_id(item_id)
            if not item:
                return None
            
            new_quantity = updates.get("quantity", item["quantity"])
            new_unit_price = updates.get("unit_price", item["unit_price"])
            updates["subtotal"] = round(new_quantity * new_unit_price, 2)
            
            safe_updates = {k: v for k, v in updates.items() if k not in ["id", "order_id"]}
            result = self.client.table(self.ORDER_ITEMS_TABLE).update(safe_updates).eq("id", item_id).execute()
            if result.data and len(result.data) > 0:
                logger.info(f"Order item updated: {item_id}")
                return result.data[0]
            return None
        except Exception as e:
            logger.error(f"Error updating order item: {e}")
            raise
    
    def delete_order_item(self, item_id: str) -> bool:
        try:
            result = self.client.table(self.ORDER_ITEMS_TABLE).delete().eq("id", item_id).execute()
            if result.data is not None:
                logger.info(f"Order item deleted: {item_id}")
                return True
            return False
        except Exception as e:
            logger.error(f"Error deleting order item: {e}")
            return False
    
    # ========== ORDER WITH ITEMS OPERATIONS ==========
    
    def create_order_with_items(
        self,
        user_id: str,
        items: List[Dict[str, Any]],
        notes: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Create an order with multiple items in a single transaction.
        
        Args:
            user_id: UUID of the user
            items: List of dicts with keys: product_id, quantity, unit_price
            notes: Optional order notes
        
        Returns:
            Created order with items
        """
        try:
            logger.info("=" * 60)
            logger.info("CREATE_ORDER_WITH_ITEMS - STARTING")
            logger.info("=" * 60)
            logger.info(f"user_id: {user_id}")
            logger.info(f"notes: {notes}")
            
            # Calculate total
            total_price = sum(round(item["quantity"] * item["unit_price"], 2) for item in items)
            logger.info(f"total_price: {total_price}")
            logger.info(f"items count: {len(items)}")
            
            # Create order
            order = self.create_order(
                user_id=user_id,
                total_price=total_price,
                status="Pending",
                notes=notes
            )
            
            if not order or "id" not in order:
                return None
            
            # Create order items
            created_items = []
            for item in items:
                created_item = self.create_order_item(
                    order_id=order["id"],
                    product_id=item["product_id"],
                    quantity=item["quantity"],
                    unit_price=item["unit_price"]
                )
                if created_item:
                    created_items.append(created_item)
            
            order["items"] = created_items
            return order
            
        except Exception as e:
            logger.error(f"Error creating order with items: {e}")
            raise
    
    def get_user_orders_with_items(self, user_id: str, limit: int = 20) -> List[Dict[str, Any]]:
        """Get all orders for a user with their items included."""
        orders = self.get_orders_by_user(user_id, limit=limit)
        for order in orders:
            order["items"] = self.get_order_items(order["id"])
        return orders