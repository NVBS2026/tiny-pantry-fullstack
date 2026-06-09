"""
Authentication Module - User registration and login
Handles user authentication with bcrypt password hashing.
"""

import bcrypt
import logging
from typing import Optional, Dict, Any

from database import supabase
from services.user_service import UserService

logger = logging.getLogger(__name__)

# Initialize user service
user_service = UserService(use_service_role=True)


def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    """Verify a password against a hash."""
    return bcrypt.checkpw(password.encode(), hashed.encode())


def register_user(name: str, email: str, password: str) -> Dict[str, Any]:
    """
    Register a new user.
    
    Args:
        name: User's full name
        email: User's email address
        password: User's password (will be hashed)
    
    Returns:
        User data if successful, error dict if failed
    """
    try:
        # Check if user already exists
        existing_user = user_service.get_user_by_email(email)
        if existing_user:
            logger.warning(f"Registration failed: email already exists - {email}")
            return {"error": "Email already registered", "success": False}
        
        # Hash password
        password_hash = hash_password(password)
        
        # Create user
        user = user_service.create_user(
            email=email,
            name=name,
            password_hash=password_hash
        )
        
        if user and "id" in user:
            logger.info(f"User registered successfully: {email}")
            # Return user data without password hash
            return {
                "id": user["id"],
                "email": user["email"],
                "name": user["name"],
                "success": True
            }
        else:
            logger.error(f"Failed to register user: {email}")
            return {"error": "Failed to create user", "success": False}
            
    except Exception as e:
        logger.error(f"Error during registration: {e}")
        return {"error": str(e), "success": False}


def login_user(email: str, password: str) -> Dict[str, Any]:
    """
    Log in a user.
    
    Args:
        email: User's email address
        password: User's password
    
    Returns:
        User data if successful, error dict if failed
    """
    try:
        # Find user by email
        user = user_service.get_user_by_email(email)
        
        if not user:
            logger.warning(f"Login failed: user not found - {email}")
            return {"error": "Invalid email or password", "success": False}
        
        # Verify password
        if not verify_password(password, user["password_hash"]):
            logger.warning(f"Login failed: invalid password for {email}")
            return {"error": "Invalid email or password", "success": False}
        
        logger.info(f"User logged in successfully: {email}")
        
        # Return user data without password hash
        return {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "success": True
        }
        
    except Exception as e:
        logger.error(f"Error during login: {e}")
        return {"error": str(e), "success": False}


def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    """
    Get user by ID.
    
    Args:
        user_id: UUID of the user
    
    Returns:
        User data if found, None otherwise
    """
    try:
        user = user_service.get_user_by_id(user_id)
        if user and "password_hash" in user:
            # Remove password hash from response
            del user["password_hash"]
        return user
    except Exception as e:
        logger.error(f"Error fetching user: {e}")
        return None


def update_user(user_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
    """
    Update user information.
    
    Args:
        user_id: UUID of the user
        updates: Fields to update
    
    Returns:
        Updated user data if successful
    """
    try:
        # If password is being updated, hash it first
        if "password" in updates:
            updates["password_hash"] = hash_password(updates.pop("password"))
        
        user = user_service.update_user(user_id, updates)
        
        if user and "password_hash" in user:
            del user["password_hash"]
        
        return user if user else {"error": "User not found", "success": False}
        
    except Exception as e:
        logger.error(f"Error updating user: {e}")
        return {"error": str(e), "success": False}


def delete_user(user_id: str) -> bool:
    """
    Delete a user.
    
    Args:
        user_id: UUID of the user to delete
    
    Returns:
        True if deleted successfully
    """
    try:
        return user_service.delete_user(user_id)
    except Exception as e:
        logger.error(f"Error deleting user: {e}")
        return False