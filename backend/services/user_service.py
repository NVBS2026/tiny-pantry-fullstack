"""
User Service - CRUD operations for users table
Handles all user-related database operations.
"""

from typing import Optional, List, Dict, Any
from datetime import datetime
import logging

from services.supabase_service import SupabaseService

logger = logging.getLogger(__name__)


class UserService:
    """Service class for user database operations."""
    
    TABLE_NAME = "users"
    
    def __init__(self, use_service_role: bool = True):
        """
        Initialize UserService.
        
        Args:
            use_service_role: If True, use service role client (bypasses RLS)
        """
        self.supabase_service = SupabaseService()
        self.client = self.supabase_service.get_client(use_service_role)
    
    def create_user(
        self,
        email: str,
        name: str,
        password_hash: str,
        id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Create a new user.
        
        Args:
            email: User's email address
            name: User's name
            password_hash: Bcrypt hashed password
            id: Optional UUID for the user (generated if not provided)
        
        Returns:
            Created user data
        """
        try:
            user_data = {
                "email": email,
                "name": name,
                "password_hash": password_hash
            }
            
            if id:
                user_data["id"] = id
            
            result = self.client.table(self.TABLE_NAME).insert(user_data).execute()
            
            if result.data:
                logger.info(f"User created successfully: {email}")
                return result.data[0]
            else:
                logger.error(f"Failed to create user: {email}")
                return {}
                
        except Exception as e:
            logger.error(f"Error creating user: {e}")
            raise
    
    def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        """
        Get user by ID.
        
        Args:
            user_id: UUID of the user
        
        Returns:
            User data or None if not found
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("id", user_id)
                .execute()
            )
            
            if result.data and len(result.data) > 0:
                return result.data[0]
            return None
            
        except Exception as e:
            logger.error(f"Error fetching user by ID: {e}")
            return None
    
    def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        """
        Get user by email.
        
        Args:
            email: User's email address
        
        Returns:
            User data or None if not found
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .eq("email", email)
                .execute()
            )
            
            if result.data and len(result.data) > 0:
                return result.data[0]
            return None
            
        except Exception as e:
            logger.error(f"Error fetching user by email: {e}")
            return None
    
    def get_all_users(self, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        """
        Get all users with pagination.
        
        Args:
            limit: Maximum number of users to return
            offset: Number of users to skip
        
        Returns:
            List of user data
        """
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
            logger.error(f"Error fetching users: {e}")
            return []
    
    def update_user(
        self,
        user_id: str,
        updates: Dict[str, Any]
    ) -> Optional[Dict[str, Any]]:
        """
        Update user information.
        
        Args:
            user_id: UUID of the user to update
            updates: Dictionary of fields to update
        
        Returns:
            Updated user data or None if not found
        """
        try:
            # Remove any fields that shouldn't be updated directly
            safe_updates = {k: v for k, v in updates.items() 
                          if k not in ['id', 'created_at']}
            
            result = (
                self.client.table(self.TABLE_NAME)
                .update(safe_updates)
                .eq("id", user_id)
                .execute()
            )
            
            if result.data and len(result.data) > 0:
                logger.info(f"User updated successfully: {user_id}")
                return result.data[0]
            return None
            
        except Exception as e:
            logger.error(f"Error updating user: {e}")
            raise
    
    def delete_user(self, user_id: str) -> bool:
        """
        Delete a user.
        
        Args:
            user_id: UUID of the user to delete
        
        Returns:
            True if deleted successfully, False otherwise
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .delete()
                .eq("id", user_id)
                .execute()
            )
            
            if result.data is not None:
                logger.info(f"User deleted successfully: {user_id}")
                return True
            return False
            
        except Exception as e:
            logger.error(f"Error deleting user: {e}")
            return False
    
    def user_exists(self, email: str) -> bool:
        """
        Check if a user exists by email.
        
        Args:
            email: User's email address
        
        Returns:
            True if user exists, False otherwise
        """
        user = self.get_user_by_email(email)
        return user is not None
    
    def search_users(
        self,
        search_term: str,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """
        Search users by name or email.
        
        Args:
            search_term: Term to search for
            limit: Maximum number of results
        
        Returns:
            List of matching users
        """
        try:
            result = (
                self.client.table(self.TABLE_NAME)
                .select("*")
                .or_(f"name.ilike.%{search_term}%,email.ilike.%{search_term}%")
                .limit(limit)
                .execute()
            )
            
            return result.data if result.data else []
            
        except Exception as e:
            logger.error(f"Error searching users: {e}")
            return []