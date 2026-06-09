"""
Pydantic Models - Data validation and serialization
Defines all request/response models for the Tiny Pantry API.
"""

from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List
from datetime import datetime
from uuid import UUID


# ============================================
# USER MODELS
# ============================================

class UserRegister(BaseModel):
    """Request model for user registration."""
    name: str = Field(..., min_length=1, max_length=255, description="User's full name")
    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(..., min_length=8, max_length=128, description="User's password")


class UserLogin(BaseModel):
    """Request model for user login."""
    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(..., min_length=1, max_length=128, description="User's password")


class UserResponse(BaseModel):
    """Response model for user data."""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    email: str
    name: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class UserUpdate(BaseModel):
    """Request model for updating user information."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    email: Optional[EmailStr] = None


# ============================================
# PRODUCT MODELS
# ============================================

class ProductCreate(BaseModel):
    """Request model for creating a product."""
    name: str = Field(..., min_length=1, max_length=255, description="Product name")
    description: Optional[str] = Field(None, max_length=2000, description="Product description")
    price: float = Field(..., gt=0, description="Product price")
    stock_quantity: int = Field(default=0, ge=0, description="Available stock")
    category: Optional[str] = Field(None, max_length=100, description="Product category")
    image_url: Optional[str] = Field(None, max_length=500, description="Product image URL")
    unit: Optional[str] = Field("g", max_length=10, description="Unit of measurement")
    available_quantities: Optional[List[int]] = Field(default_factory=lambda: [50, 100, 250, 500], description="Available quantity options")
    sustainability: Optional[str] = Field("Saved 50g CO2 by buying only what you need", description="Sustainability message")
    tags: Optional[List[str]] = Field(default_factory=list, description="Product tags for searching")


class ProductResponse(BaseModel):
    """Response model for product data."""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    name: str
    description: Optional[str] = None
    price: float
    stock_quantity: Optional[int] = 0
    category: Optional[str] = None
    image_url: Optional[str] = None
    is_active: bool = True
    unit: str = "g"
    available_quantities: List[int] = [50, 100, 250, 500]
    sustainability: str = "Saved 50g CO2 by buying only what you need"
    tags: List[str] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ProductUpdate(BaseModel):
    """Request model for updating a product."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=2000)
    price: Optional[float] = Field(None, gt=0)
    stock_quantity: Optional[int] = Field(None, ge=0)
    category: Optional[str] = Field(None, max_length=100)
    image_url: Optional[str] = Field(None, max_length=500)
    is_active: Optional[bool] = None
    unit: Optional[str] = Field(None, max_length=10)
    available_quantities: Optional[List[int]] = None
    sustainability: Optional[str] = Field(None, max_length=500)
    tags: Optional[List[str]] = None


class ProductListResponse(BaseModel):
    """Response model for product list."""
    products: List[ProductResponse]
    total: int
    limit: int
    offset: int


# ============================================
# ORDER MODELS
# ============================================

class OrderItemCreate(BaseModel):
    """Request model for creating an order item."""
    product_id: str = Field(..., description="Product UUID")
    quantity: int = Field(..., ge=1, description="Quantity ordered")
    unit_price: float = Field(..., gt=0, description="Price per unit")


class OrderCreate(BaseModel):
    """Request model for creating an order."""
    user_id: str = Field(..., description="User UUID")
    total_price: float = Field(..., ge=0, description="Total order price")
    notes: Optional[str] = Field(None, max_length=2000, description="Order notes")


class OrderCreateWithItems(BaseModel):
    """Request model for creating an order with items."""
    user_id: str = Field(..., description="User UUID")
    items: List[OrderItemCreate] = Field(..., min_length=1)
    notes: Optional[str] = Field(None, max_length=2000, description="Order notes")


class OrderItemResponse(BaseModel):
    """Response model for order item data."""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    order_id: str
    product_id: str
    quantity: int
    unit_price: Optional[float] = None
    subtotal: float
    created_at: Optional[datetime] = None


class OrderResponse(BaseModel):
    """Response model for order data."""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    user_id: str
    total_price: float
    status: str
    notes: Optional[str] = None
    created_at: Optional[datetime] = None
    items: Optional[List[OrderItemResponse]] = None


class OrderUpdate(BaseModel):
    """Request model for updating an order."""
    status: Optional[str] = Field(None, min_length=1, max_length=50)
    notes: Optional[str] = Field(None, max_length=2000)


class OrderListResponse(BaseModel):
    """Response model for order list."""
    orders: List[OrderResponse]
    total: int
    limit: int
    offset: int


# ============================================
# CONTAINER RETURN MODELS
# ============================================

class ContainerReturnCreate(BaseModel):
    """Request model for creating a container return."""
    user_id: str = Field(..., description="User UUID")
    container_type: str = Field(..., min_length=1, max_length=100, description="Type of container")
    quantity: int = Field(default=1, ge=1, description="Number of containers")
    order_id: Optional[str] = Field(None, description="Related order UUID")
    notes: Optional[str] = Field(None, max_length=2000)


class ContainerReturnResponse(BaseModel):
    """Response model for container return data."""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    user_id: str
    order_id: Optional[str] = None
    container_type: str
    quantity: int
    status: str
    return_date: Optional[datetime] = None
    processed_at: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ContainerReturnUpdate(BaseModel):
    """Request model for updating a container return."""
    container_type: Optional[str] = Field(None, min_length=1, max_length=100)
    quantity: Optional[int] = Field(None, ge=1)
    status: Optional[str] = Field(None, min_length=1, max_length=50)
    notes: Optional[str] = Field(None, max_length=2000)


class ContainerReturnListResponse(BaseModel):
    """Response model for container return list."""
    returns: List[ContainerReturnResponse]
    total: int
    limit: int
    offset: int


class ContainerReturnSummary(BaseModel):
    """Summary of container returns for a user."""
    total_returns: int
    total_containers: int
    pending: int
    processed: int
    completed: int
    rejected: int


# ============================================
# API RESPONSE WRAPPERS
# ============================================

class MessageResponse(BaseModel):
    """Standard response with a message."""
    message: str
    success: bool = True


class ErrorResponse(BaseModel):
    """Standard error response."""
    detail: str | dict
    success: bool = False


class HealthCheckResponse(BaseModel):
    """Health check response."""
    status: str = "healthy"
    database: str = "connected"
    version: str = "1.0.0"