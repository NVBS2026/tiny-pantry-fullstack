"""
Database Module - Supabase Connection and Configuration
Provides centralized database access for the Tiny Pantry application.
"""

from supabase import create_client, Client
from dotenv import load_dotenv
import os
import logging
from typing import Optional

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================
# Environment Variables
# ============================================

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")

# Validate required configuration
if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError(
        "Supabase credentials not configured. "
        "Please set SUPABASE_URL and SUPABASE_KEY in your .env file."
    )

# ============================================
# Supabase Client Initialization
# ============================================

# Anon client - respects Row Level Security (RLS)
# Use this for regular application operations
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Service role client - bypasses RLS
# Use this only for admin operations that need full access
_service_client: Optional[Client] = None

def get_service_client() -> Optional[Client]:
    """
    Get the service role client for admin operations.
    Returns None if SUPABASE_SERVICE_KEY is not configured.
    """
    global _service_client
    if _service_client is None and SUPABASE_SERVICE_KEY:
        _service_client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    return _service_client

# ============================================
# Connection Testing
# ============================================

def test_connection() -> bool:
    """
    Test the Supabase connection.
    Returns True if connection is successful.
    """
    try:
        # Simple query to test connection
        result = supabase.from_("products").select("id").limit(1).execute()
        return result is not None
    except Exception as e:
        logger.error(f"Supabase connection test failed: {e}")
        return False

# ============================================
# Logging
# ============================================

logger.info("Database module initialized")
logger.info(f"Supabase URL: {SUPABASE_URL[:30]}...")
logger.info(f"Service key configured: {SUPABASE_SERVICE_KEY is not None}")

__all__ = [
    "supabase",
    "get_service_client",
    "test_connection",
    "SUPABASE_URL",
    "SUPABASE_KEY",
    "SUPABASE_SERVICE_KEY"
]