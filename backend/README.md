# Tiny Pantry Backend - Supabase Integration

A FastAPI backend for Tiny Pantry with full Supabase database integration.

## Project Structure

```
backend/
├── app.py                      # Main FastAPI application
├── database.py                 # Supabase connection configuration
├── models.py                   # Pydantic data models
├── auth.py                     # Authentication handlers
├── products.py                 # Product management endpoints
├── orders.py                   # Order management endpoints
├── container_returns.py        # Container return management
├── .env                        # Environment variables (DO NOT COMMIT)
├── .env.example               # Example environment file
├── requirements.txt           # Python dependencies
├── sql/
│   └── schema.sql            # Supabase database schema
└── services/
    ├── __init__.py
    ├── supabase_service.py    # Core Supabase client
    ├── user_service.py        # User CRUD operations
    ├── product_service.py     # Product CRUD operations
    ├── order_service.py       # Order & order items CRUD
    └── container_return_service.py  # Container returns CRUD
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your Supabase credentials:
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_KEY`: Your Supabase anon/public key
   - `SUPABASE_SERVICE_KEY`: (Optional) Service role key for admin operations

### 3. Set Up Supabase Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the contents of `sql/schema.sql` to create all tables

The schema creates these tables:
- `users` - User accounts
- `products` - Product inventory
- `orders` - Order headers
- `order_items` - Individual order line items
- `container_returns` - Container return tracking

### 4. Run the Server

```bash
# Development
uvicorn app:app --reload --host 0.0.0.0 --port 8000

# Production
uvicorn app:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Endpoints

### Health Check
- `GET /` - Health check with database status
- `GET /health` - Detailed health check

### Authentication
- `POST /register` - Register new user
- `POST /login` - User login
- `GET /users/{user_id}` - Get user by ID

### Products
- `GET /products` - List all products (with optional search/category filter)
- `GET /products/{product_id}` - Get single product
- `POST /products` - Create new product
- `PUT /products/{product_id}` - Update product
- `DELETE /products/{product_id}` - Soft delete product

### Orders
- `GET /orders` - List orders (filter by status or user_id)
- `GET /orders/{order_id}` - Get order with items
- `POST /orders` - Create order
- `POST /orders/with-items` - Create order with multiple items
- `PUT /orders/{order_id}` - Update order
- `PATCH /orders/{order_id}/status` - Update order status
- `POST /orders/{order_id}/cancel` - Cancel order

### Container Returns
- `GET /container-returns` - List container returns
- `GET /container-returns/{return_id}` - Get single return
- `POST /container-returns` - Create return request
- `PUT /container-returns/{return_id}` - Update return
- `POST /container-returns/{return_id}/process` - Mark as processed
- `POST /container-returns/{return_id}/complete` - Mark as completed
- `POST /container-returns/{return_id}/reject` - Reject return

## Service Layer Architecture

The application uses a service layer pattern for clean separation of concerns:

```
API Layer (app.py, auth.py, products.py, etc.)
    ↓
Service Layer (services/*.py)
    ↓
Database Layer (database.py → Supabase)
```

### Service Classes

Each service provides full CRUD operations:

- **UserService**: User registration, authentication, profile management
- **ProductService**: Product inventory management, stock tracking
- **OrderService**: Order creation, status management, order items
- **ContainerReturnService**: Container return tracking and processing

## Security Notes

1. **Never commit `.env`** - It contains sensitive credentials
2. **Service Role Key** - Only use on the server, never expose to clients
3. **Row Level Security (RLS)** - Enabled on all tables for data protection
4. **Password Hashing** - All passwords are hashed with bcrypt

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_KEY` | Yes | Anon/public API key |
| `SUPABASE_SERVICE_KEY` | No | Service role key (admin only) |
| `APP_ENV` | No | Environment (dev/staging/prod) |
| `DEBUG` | No | Enable debug mode |

## Testing the Connection

The health check endpoint verifies database connectivity:

```bash
curl http://localhost:8000/health
```

Response:
```json
{
  "status": "healthy",
  "database": "connected",
  "version": "1.0.0"
}
```

## Development

### Adding New Tables

1. Update `sql/schema.sql` with new table definition
2. Create a new service class in `services/`
3. Add CRUD methods following the existing pattern
4. Create Pydantic models in `models.py`
5. Add API endpoints in `app.py` or new module

### Code Style

- Use type hints throughout
- Include docstrings for all public functions
- Follow PEP 8 guidelines
- Use try/except with proper logging

## License

MIT License