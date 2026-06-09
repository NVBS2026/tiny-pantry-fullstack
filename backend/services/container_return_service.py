"""
Container Return Service - CRUD operations for container_returns table
Handles all container return-related database operations.
"""

from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
import logging

from services.supabase_service import SupabaseService

logger = logging.getLogger(__name__)


class ContainerReturnService:
    """Service class for container return database operations."""
    
    TABLE_NAME = "container_returns"
    VALID_STATUSES = ["Pending", "Received", "Processed", "Completed", "Rejected"]
    
    def __init__(self, use_service_role: bool = True):
        self.supabase_service = SupabaseService()
        self.client = self.supabase_service.get_client(use_service_role)
    
    # ========== CONTAINER RETURN CRUD ==========
    
    def create_container_return(
        self,
        user_id: str,
        container_type: str,
        quantity: int = 1,
        order_id: Optional[str] = None,
        status: str = "Pending",
        notes: Optional[str] = None,
        id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Create a new container return request.
        
        Args:
            user_id: UUID of the user returning containers
            container_type: Type of container (e.g., "Glass Jar", "Plastic Container")
            quantity: Number of containers being returned
            order_id: Optional reference to original order
            status: Return status
            notes: Additional notes
            id: Optional UUID for the return
        
        Returns:
            Created container return data
        """
        try:
            return_data = {
                "user_id": user_id,
                "container_type": container_type,
                "quantity": quantity,
                "order_id": order_id,
                "status": status,
                "notes": notes,
                "return_date": datetime.now(timezone.utc).isoformat()
            }
            
            if id:
                return_data["id"] = id
            
            result = self.client.table(self.TABLE_NAME).insert(return_data).execute()
            
            if result.data:
                logger.info(f"Container return created: {result.data[0]['id']}")
                return result.data[0]
            return {}
            
        except Exception as e:
            logger.error(f"Error creating container return: {e}")
            raise
    
    def get_return_by_id(self, return_id: str) -> Optional[Dict[str, Any]]:
        """Get container return by ID."""
        try:
            result = self.client.table(self.TABLE_NAME).select("*").eq("id", return_id).execute()
            if result.data and len(result.data) > 0:
                return result.data[0]
            return None
        except Exception as e:
            logger.error(f"Error fetching container return: {e}")
            return None
    
    def get_returns_by_user(self, user_id: str, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        """Get all container returns for a specific user."""
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("user_id", user_id)
                .range(offset, offset + limit - 1)
                .order("created_at", desc=True)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching user container returns: {e}")
            return []
    
    def get_returns_by_order(self, order_id: str) -> List[Dict[str, Any]]:
        """Get all container returns for a specific order."""
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("order_id", order_id)
                .order("created_at", desc=True)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching order container returns: {e}")
            return []
    
    def get_returns_by_status(self, status: str, limit: int = 100) -> List[Dict[str, Any]]:
        """Get container returns by status."""
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("status", status)
                .limit(limit)
                .order("created_at", desc=True)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching returns by status: {e}")
            return []
    
    def update_container_return(
        self,
        return_id: str,
        updates: Dict[str, Any]
    ) -> Optional[Dict[str, Any]]:
        """Update container return information."""
        try:
            safe_updates = {k: v for k, v in updates.items() 
                          if k not in ["id", "user_id", "created_at", "return_date"]}
            
            result = self.client.table(self.TABLE_NAME).update(safe_updates).eq("id", return_id).execute()
            
            if result.data and len(result.data) > 0:
                logger.info(f"Container return updated: {return_id}")
                return result.data[0]
            return None
        except Exception as e:
            logger.error(f"Error updating container return: {e}")
            raise
    
    def update_return_status(self, return_id: str, status: str) -> Optional[Dict[str, Any]]:
        """
        Update container return status.
        
        Args:
            return_id: UUID of the return
            status: New status
        
        Returns:
            Updated return data
        """
        if status not in self.VALID_STATUSES:
            raise ValueError(f"Invalid status: {status}. Must be one of {self.VALID_STATUSES}")
        
        updates = {"status": status}
        
        # Set processed_at when status changes to Processed or Completed
        if status in ["Processed", "Completed"]:
            updates["processed_at"] = datetime.now(timezone.utc).isoformat()
        
        return self.update_container_return(return_id, updates)
    
    def process_return(self, return_id: str, notes: Optional[str] = None) -> Optional[Dict[str, Any]]:
        """
        Mark a container return as processed.
        
        Args:
            return_id: UUID of the return to process
            notes: Optional processing notes
        
        Returns:
            Updated return data
        """
        updates = {
            "status": "Processed",
            "processed_at": datetime.now(timezone.utc).isoformat()
        }
        if notes:
            updates["notes"] = notes
        
        return self.update_container_return(return_id, updates)
    
    def complete_return(self, return_id: str) -> Optional[Dict[str, Any]]:
        """Mark a container return as completed."""
        return self.update_return_status(return_id, "Completed")
    
    def reject_return(self, return_id: str, reason: str) -> Optional[Dict[str, Any]]:
        """
        Reject a container return.
        
        Args:
            return_id: UUID of the return to reject
            reason: Reason for rejection
        
        Returns:
            Updated return data
        """
        return self.update_container_return(return_id, {"status": "Rejected", "notes": reason})
    
    def delete_container_return(self, return_id: str) -> bool:
        """Delete a container return (only allowed for Pending returns)."""
        try:
            return_data = self.get_return_by_id(return_id)
            if return_data and return_data["status"] != "Pending":
                logger.warning(f"Cannot delete return with status: {return_data['status']}")
                return False
            
            result = self.client.table(self.TABLE_NAME).delete().eq("id", return_id).execute()
            
            if result.data is not None:
                logger.info(f"Container return deleted: {return_id}")
                return True
            return False
        except Exception as e:
            logger.error(f"Error deleting container return: {e}")
            return False
    
    def get_all_returns(self, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        """Get all container returns with pagination."""
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .range(offset, offset + limit - 1)
                .order("created_at", desc=True)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching all container returns: {e}")
            return []
    
    def get_pending_returns(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Get all pending container returns."""
        return self.get_returns_by_status("Pending", limit)
    
    def get_user_return_summary(self, user_id: str) -> Dict[str, Any]:
        """
        Get a summary of container returns for a user.
        
        Args:
            user_id: UUID of the user
        
        Returns:
            Dictionary with return statistics
        """
        returns = self.get_returns_by_user(user_id, limit=1000)
        
        summary = {
            "total_returns": len(returns),
            "total_containers": sum(r.get("quantity", 0) for r in returns),
            "pending": 0,
            "processed": 0,
            "completed": 0,
            "rejected": 0
        }
        
        for ret in returns:
            status = ret.get("status", "").lower()
            if status == "pending":
                summary["pending"] += 1
            elif status == "processed":
                summary["processed"] += 1
            elif status == "completed":
                summary["completed"] += 1
            elif status == "rejected":
                summary["rejected"] += 1
        
        return summary
    
    def get_returns_by_date_range(
        self,
        start_date: datetime,
        end_date: datetime,
        limit: int = 100
    ) -> List[Dict[str, Any]]:
        """
        Get container returns within a date range.
        
        Args:
            start_date: Start of date range
            end_date: End of date range
            limit: Maximum number of results
        
        Returns:
            List of container returns in the date range
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .gte("return_date", start_date.isoformat())
                .lte("return_date", end_date.isoformat())
                .limit(limit)
                .order("return_date", desc=True)
                .execute()
            )
            return result.data if result.data else []
        except Exception as e:
            logger.error(f"Error fetching returns by date range: {e}")
            return []