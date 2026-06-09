"""
Tiny Pantry API - Main Application Entry Point
FastAPI application with Supabase integration.
"""

from fastapi import FastAPI, HTTPException, Query, Path
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List, Optional
import logging

from models import (
    UserRegister, UserLogin, UserResponse,
    ProductCreate, ProductResponse, ProductUpdate,
    OrderCreate, OrderCreateWithItems, OrderResponse, OrderUpdate,
    ContainerReturnCreate, ContainerReturnResponse, ContainerReturnUpdate,
    MessageResponse, ErrorResponse, HealthCheckResponse
)
from auth import register_user, login_user, get_user_by_id
from products import (
    get_products, get_product, create_product,
    update_product, delete_product, search_products,
    get_products_by_category
)
from orders import (
    create_order, create_order_with_items, get_order,
    get_order_with_items, get_user_orders, update_order,
    update_order_status, cancel_order, get_orders_by_status
)
from container_returns import (
    create_container_return, get_container_return,
    get_user_container_returns, update_container_return,
    process_container_return, complete_container_return,
    reject_container_return, get_container_returns_by_status,
    get_pending_returns
)
from database import test_connection

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Tiny Pantry API",
    description="API for managing pantry products, orders, and container returns",
    version="1.0.0"
)

# Configure CORS - Allow specific origins for local development and Assignment 3 deployment
# Frontend runs on Vite dev server at localhost:5173 or 127.0.0.1:5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://tiny-pantry-fullstack.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# HEALTH CHECK
# ============================================

@app.get("/", response_model=HealthCheckResponse, tags=["Health"])
def root():
    """Health check endpoint."""
    db_status = "connected" if test_connection() else "disconnected"
    return HealthCheckResponse(database=db_status)


@app.get("/health", response_model=HealthCheckResponse, tags=["Health"])
def health_check():
    """Detailed health check."""
    return HealthCheckResponse(
        status="healthy",
        database="connected" if test_connection() else "disconnected",
        version="1.0.0"
    )


# ============================================
# AUTHENTICATION ENDPOINTS
# ============================================

@app.post("/register", response_model=UserResponse, tags=["Auth"])
def register(user: UserRegister):
    """Register a new user."""
    result = register_user(user.name, user.email, user.password)
    if not result.get("success"):
        raise HTTPException(status_code=400, detail=result.get("error", "Registration failed"))
    return UserResponse(**result)


@app.post("/login", response_model=UserResponse, tags=["Auth"])
def login(user: UserLogin):
    """Log in a user."""
    result = login_user(user.email, user.password)
    if not result.get("success"):
        raise HTTPException(status_code=401, detail=result.get("error", "Invalid credentials"))
    return UserResponse(**result)


@app.get("/users/{user_id}", response_model=UserResponse, tags=["Users"])
def get_user(user_id: str = Path(..., description="User UUID")):
    """Get user by ID."""
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user)


# ============================================
# PRODUCT ENDPOINTS
# ============================================

@app.get("/products", response_model=List[ProductResponse], tags=["Products"])
def list_products(
    limit: int = Query(100, ge=1, le=200),
    offset: int = Query(0, ge=0),
    category: Optional[str] = None,
    search: Optional[str] = None
):
    """Get all products with optional filtering."""
    if search:
        products = search_products(search, limit=limit)
    elif category:
        products = get_products_by_category(category, limit=limit)
    else:
        products = get_products(limit=limit, offset=offset)
    return [ProductResponse(**p) for p in products]


@app.get("/products/{product_id}", response_model=ProductResponse, tags=["Products"])
def get_single_product(product_id: str = Path(..., description="Product UUID")):
    """Get a product by ID."""
    product = get_product(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return ProductResponse(**product)


@app.post("/products", response_model=ProductResponse, tags=["Products"])
def create_new_product(product: ProductCreate):
    """Create a new product."""
    result = create_product(
        name=product.name,
        price=product.price,
        stock_quantity=product.stock_quantity,
        description=product.description,
        category=product.category,
        image_url=product.image_url
    )
    if not result:
        raise HTTPException(status_code=400, detail="Failed to create product")
    return ProductResponse(**result)


@app.put("/products/{product_id}", response_model=ProductResponse, tags=["Products"])
def update_existing_product(
    product_id: str = Path(..., description="Product UUID"),
    updates: ProductUpdate = None
):
    """Update a product."""
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")
    result = update_product(product_id, updates.model_dump(exclude_unset=True))
    if not result:
        raise HTTPException(status_code=404, detail="Product not found")
    return ProductResponse(**result)


@app.delete("/products/{product_id}", response_model=MessageResponse, tags=["Products"])
def delete_existing_product(product_id: str = Path(..., description="Product UUID")):
    """Soft delete a product (mark as inactive)."""
    success = delete_product(product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Product not found")
    return MessageResponse(message="Product deleted successfully")


# ============================================
# ORDER ENDPOINTS
# ============================================

@app.get("/orders", response_model=List[OrderResponse], tags=["Orders"])
def list_orders(
    limit: int = Query(100, ge=1, le=200),
    offset: int = Query(0, ge=0),
    status: Optional[str] = None,
    user_id: Optional[str] = None
):
    """Get orders with optional filtering."""
    if status:
        orders = get_orders_by_status(status, limit=limit)
    elif user_id:
        orders = get_user_orders(user_id, limit=limit, offset=offset)
    else:
        orders = get_user_orders("", limit=limit, offset=offset)  # Empty user_id returns all
    return [OrderResponse(**o) for o in orders]


@app.get("/orders/{order_id}", response_model=OrderResponse, tags=["Orders"])
def get_single_order(order_id: str = Path(..., description="Order UUID")):
    """Get an order by ID with its items."""
    order = get_order_with_items(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return OrderResponse(**order)


@app.post("/orders", response_model=OrderResponse, tags=["Orders"])
def create_new_order(order: OrderCreate):
    """Create a new order."""
    result = create_order(
        user_id=order.user_id,
        total_price=order.total_price,
        notes=order.notes
    )
    if not result:
        raise HTTPException(status_code=400, detail="Failed to create order")
    return OrderResponse(**result)


@app.post("/orders/with-items", response_model=OrderResponse, tags=["Orders"])
def create_order_with_items_endpoint(order: OrderCreateWithItems):
    """Create an order with multiple items."""
    # Log the incoming request payload for debugging
    logger.info("=" * 60)
    logger.info("POST /orders/with-items - REQUEST PAYLOAD")
    logger.info("=" * 60)
    logger.info(f"user_id: {order.user_id}")
    logger.info(f"notes: {order.notes}")
    logger.info(f"items count: {len(order.items)}")
    for i, item in enumerate(order.items):
        logger.info(f"  Item {i+1}: product_id={item.product_id}, quantity={item.quantity}, unit_price={item.unit_price}")
    logger.info("-" * 60)
    
    items = [
        {
            "product_id": item.product_id,
            "quantity": item.quantity,
            "unit_price": item.unit_price
        }
        for item in order.items
    ]
    
    # Log the transformed items payload
    logger.info("TRANSFORMED ITEMS PAYLOAD:")
    logger.info(f"items: {items}")
    logger.info("=" * 60)
    
    result = create_order_with_items(
        user_id=order.user_id,
        items=items,
        notes=order.notes
    )
    
    # Check if result contains an error
    if not result or "error" in result:
        error_msg = result.get("error", "Failed to create order") if isinstance(result, dict) else "Failed to create order"
        logger.error(f"Order creation failed: {error_msg}")
        raise HTTPException(status_code=400, detail={"message": "Failed to create order", "error": error_msg})
    
    logger.info(f"Order created successfully: {result.get('id', 'unknown')}")
    return OrderResponse(**result)


@app.put("/orders/{order_id}", response_model=OrderResponse, tags=["Orders"])
def update_existing_order(
    order_id: str = Path(..., description="Order UUID"),
    updates: OrderUpdate = None
):
    """Update an order."""
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")
    result = update_order(order_id, updates.model_dump(exclude_unset=True))
    if not result:
        raise HTTPException(status_code=404, detail="Order not found")
    return OrderResponse(**result)


@app.patch("/orders/{order_id}/status", response_model=OrderResponse, tags=["Orders"])
def update_order_status_endpoint(
    order_id: str = Path(..., description="Order UUID"),
    status: str = Query(..., description="New order status")
):
    """Update order status."""
    result = update_order_status(order_id, status)
    if not result:
        raise HTTPException(status_code=404, detail="Order not found")
    return OrderResponse(**result)


@app.post("/orders/{order_id}/cancel", response_model=OrderResponse, tags=["Orders"])
def cancel_existing_order(order_id: str = Path(..., description="Order UUID")):
    """Cancel an order."""
    result = cancel_order(order_id)
    if not result:
        raise HTTPException(status_code=404, detail="Order not found or cannot be cancelled")
    return OrderResponse(**result)


# ============================================
# CONTAINER RETURN ENDPOINTS
# ============================================

@app.get("/container-returns", response_model=List[ContainerReturnResponse], tags=["Container Returns"])
def list_container_returns(
    limit: int = Query(100, ge=1, le=200),
    offset: int = Query(0, ge=0),
    status: Optional[str] = None,
    user_id: Optional[str] = None
):
    """Get container returns with optional filtering."""
    if status:
        returns = get_container_returns_by_status(status, limit=limit)
    elif user_id:
        returns = get_user_container_returns(user_id, limit=limit, offset=offset)
    else:
        returns = get_pending_returns(limit=limit)
    return [ContainerReturnResponse(**r) for r in returns]


@app.get("/container-returns/{return_id}", response_model=ContainerReturnResponse, tags=["Container Returns"])
def get_single_container_return(return_id: str = Path(..., description="Return UUID")):
    """Get a container return by ID."""
    ret = get_container_return(return_id)
    if not ret:
        raise HTTPException(status_code=404, detail="Container return not found")
    return ContainerReturnResponse(**ret)


@app.post("/container-returns", response_model=ContainerReturnResponse, tags=["Container Returns"])
def create_container_return_endpoint(container_return: ContainerReturnCreate):
    """Create a new container return request."""
    result = create_container_return(
        user_id=container_return.user_id,
        container_type=container_return.container_type,
        quantity=container_return.quantity,
        order_id=container_return.order_id,
        notes=container_return.notes
    )
    if not result:
        raise HTTPException(status_code=400, detail="Failed to create container return")
    return ContainerReturnResponse(**result)


@app.put("/container-returns/{return_id}", response_model=ContainerReturnResponse, tags=["Container Returns"])
def update_container_return_endpoint(
    return_id: str = Path(..., description="Return UUID"),
    updates: ContainerReturnUpdate = None
):
    """Update a container return."""
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")
    result = update_container_return(return_id, updates.model_dump(exclude_unset=True))
    if not result:
        raise HTTPException(status_code=404, detail="Container return not found")
    return ContainerReturnResponse(**result)


@app.post("/container-returns/{return_id}/process", response_model=ContainerReturnResponse, tags=["Container Returns"])
def process_container_return_endpoint(
    return_id: str = Path(..., description="Return UUID"),
    notes: Optional[str] = Query(None, description="Processing notes")
):
    """Mark a container return as processed."""
    result = process_container_return(return_id, notes)
    if not result:
        raise HTTPException(status_code=404, detail="Container return not found")
    return ContainerReturnResponse(**result)


@app.post("/container-returns/{return_id}/complete", response_model=ContainerReturnResponse, tags=["Container Returns"])
def complete_container_return_endpoint(return_id: str = Path(..., description="Return UUID")):
    """Mark a container return as completed."""
    result = complete_container_return(return_id)
    if not result:
        raise HTTPException(status_code=404, detail="Container return not found")
    return ContainerReturnResponse(**result)


@app.post("/container-returns/{return_id}/reject", response_model=ContainerReturnResponse, tags=["Container Returns"])
def reject_container_return_endpoint(
    return_id: str = Path(..., description="Return UUID"),
    reason: str = Query(..., description="Reason for rejection")
):
    """Reject a container return."""
    result = reject_container_return(return_id, reason)
    if not result:
        raise HTTPException(status_code=404, detail="Container return not found")
    return ContainerReturnResponse(**result)


# ============================================
# ERROR HANDLERS
# ============================================

@app.exception_handler(404)
async def not_found_handler(request, exc):
    return JSONResponse(
        status_code=404,
        content=ErrorResponse(detail="Resource not found", success=False).model_dump()
    )


@app.exception_handler(500)
async def internal_error_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content=ErrorResponse(detail="Internal server error", success=False).model_dump()
    )


# ============================================
# MAIN
# ============================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)