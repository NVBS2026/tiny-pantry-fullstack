"""
Container Returns Module - Container return management
Handles all container return-related operations.
"""

import logging
from typing import List, Dict, Any, Optional
from datetime import datetime

from services.container_return_service import ContainerReturnService

logger = logging.getLogger(__name__)

# Initialize container return service
container_return_service = ContainerReturnService(use_service_role=True)


# ========== CONTAINER RETURN CRUD ==========

def create_container_return(
    user_id: str,
    container_type: str,
    quantity: int = 1,
    order_id: Optional[str] = None,
    notes: Optional[str] = None
) -> Dict[str, Any]:
    """
    Create a new container return request.
    
    Args:
        user_id: UUID of the user returning containers
        container_type: Type of container (e.g., "Glass Jar")
        quantity: Number of containers being returned
        order_id: Optional reference to original order
        notes: Additional notes
    
    Returns:
        Created container return data
    """
    try:
        return container_return_service.create_container_return(
            user_id=user_id,
            container_type=container_type,
            quantity=quantity,
            order_id=order_id,
            notes=notes
        )
    except Exception as e:
        logger.error(f"Error creating container return: {e}")
        return {}


def get_container_return(return_id: str) -> Optional[Dict[str, Any]]:
    """
    Get a container return by ID.
    
    Args:
        return_id: UUID of the return
    
    Returns:
        Container return data if found
    """
    try:
        return container_return_service.get_return_by_id(return_id)
    except Exception as e:
        logger.error(f"Error fetching container return: {e}")
        return None


def get_user_container_returns(
    user_id: str,
    limit: int = 50,
    offset: int = 0
) -> List[Dict[str, Any]]:
    """
    Get all container returns for a user.
    
    Args:
        user_id: UUID of the user
        limit: Maximum number of returns
        offset: Number of returns to skip
    
    Returns:
        List of container returns
    """
    try:
        return container_return_service.get_returns_by_user(
            user_id=user_id,
            limit=limit,
            offset=offset
        )
    except Exception as e:
        logger.error(f"Error fetching user container returns: {e}")
        return []


def get_container_returns_by_status(status: str, limit: int = 100) -> List[Dict[str, Any]]:
    """
    Get container returns by status.
    
    Args:
        status: Return status to filter by
        limit: Maximum number of returns
    
    Returns:
        List of container returns with the specified status
    """
    try:
        return container_return_service.get_returns_by_status(status, limit=limit)
    except Exception as e:
        logger.error(f"Error fetching container returns by status: {e}")
        return []


def update_container_return(
    return_id: str,
    updates: Dict[str, Any]
) -> Optional[Dict[str, Any]]:
    """
    Update a container return.
    
    Args:
        return_id: UUID of the return
        updates: Fields to update
    
    Returns:
        Updated container return data
    """
    try:
        return container_return_service.update_container_return(return_id, updates)
    except Exception as e:
        logger.error(f"Error updating container return: {e}")
        return None


def process_container_return(
    return_id: str,
    notes: Optional[str] = None
) -> Optional[Dict[str, Any]]:
    """
    Mark a container return as processed.
    
    Args:
        return_id: UUID of the return
        notes: Optional processing notes
    
    Returns:
        Updated container return data
    """
    try:
        return container_return_service.process_return(return_id, notes)
    except Exception as e:
        logger.error(f"Error processing container return: {e}")
        return None


def complete_container_return(return_id: str) -> Optional[Dict[str, Any]]:
    """
    Mark a container return as completed.
    
    Args:
        return_id: UUID of the return
    
    Returns:
        Updated container return data
    """
    try:
        return container_return_service.complete_return(return_id)
    except Exception as e:
        logger.error(f"Error completing container return: {e}")
        return None


def reject_container_return(
    return_id: str,
    reason: str
) -> Optional[Dict[str, Any]]:
    """
    Reject a container return.
    
    Args:
        return_id: UUID of the return
        reason: Reason for rejection
    
    Returns:
        Updated container return data
    """
    try:
        return container_return_service.reject_return(return_id, reason)
    except Exception as e:
        logger.error(f"Error rejecting container return: {e}")
        return None


def delete_container_return(return_id: str) -> bool:
    """
    Delete a container return (only pending returns).
    
    Args:
        return_id: UUID of the return
    
    Returns:
        True if deleted successfully
    """
    try:
        return container_return_service.delete_container_return(return_id)
    except Exception as e:
        logger.error(f"Error deleting container return: {e}")
        return False


def get_user_return_summary(user_id: str) -> Dict[str, Any]:
    """
    Get a summary of container returns for a user.
    
    Args:
        user_id: UUID of the user
    
    Returns:
        Dictionary with return statistics
    """
    try:
        return container_return_service.get_user_return_summary(user_id)
    except Exception as e:
        logger.error(f"Error fetching user return summary: {e}")
        return {}


def get_pending_returns(limit: int = 50) -> List[Dict[str, Any]]:
    """
    Get all pending container returns.
    
    Args:
        limit: Maximum number of returns
    
    Returns:
        List of pending container returns
    """
    try:
        return container_return_service.get_pending_returns(limit=limit)
    except Exception as e:
        logger.error(f"Error fetching pending returns: {e}")
        return []


def get_all_returns(limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
    """
    Get all container returns with pagination.
    
    Args:
        limit: Maximum number of returns
        offset: Number of returns to skip
    
    Returns:
        List of container returns
    """
    try:
        return container_return_service.get_all_returns(limit=limit, offset=offset)
    except Exception as e:
        logger.error(f"Error fetching all container returns: {e}")
        return []