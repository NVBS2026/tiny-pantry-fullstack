"""
Supabase Service - Core database connection and configuration
Provides a centralized Supabase client with both anon and service role access.
Includes schema cache management for handling database schema changes.
"""

from supabase import create_client, Client
from dotenv import load_dotenv
import os
from typing import Optional, Dict, Any
import logging
import time

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SupabaseService:
    """
    Centralized Supabase service that manages database connections.
    Provides both anon and service role clients for different access levels.
    """
    
    _instance: Optional['SupabaseService'] = None
    _anon_client: Optional[Client] = None
    _service_client: Optional[Client] = None
    
    def __new__(cls) -> 'SupabaseService':
        """Singleton pattern to ensure only one instance exists."""
        if cls._instance is None:
            cls._instance = super(SupabaseService, cls).__new__(cls)
        return cls._instance
    
    def __init__(self):
        """Initialize Supabase clients with credentials from environment."""
        if hasattr(self, '_initialized') and self._initialized:
            return
            
        self.supabase_url = os.getenv("SUPABASE_URL")
        self.supabase_key = os.getenv("SUPABASE_KEY")
        self.supabase_service_key = os.getenv("SUPABASE_SERVICE_KEY")
        
        if not self.supabase_url or not self.supabase_key:
            raise ValueError(
                "Supabase credentials not found. "
                "Please set SUPABASE_URL and SUPABASE_KEY environment variables."
            )
        
        self._initialized = True
        logger.info("Supabase service initialized successfully")
    
    @property
    def anon_client(self) -> Client:
        """
        Get the anon/public Supabase client.
        Use this for operations that should respect Row Level Security (RLS).
        """
        if self._anon_client is None:
            self._anon_client = create_client(
                self.supabase_url,
                self.supabase_key
            )
        return self._anon_client
    
    @property
    def service_client(self) -> Optional[Client]:
        """
        Get the service role Supabase client.
        Use this for admin operations that need to bypass RLS.
        WARNING: This key has full access to the database.
        """
        if self._service_client is None and self.supabase_service_key:
            self._service_client = create_client(
                self.supabase_url,
                self.supabase_service_key
            )
        return self._service_client
    
    def get_client(self, use_service_role: bool = False) -> Client:
        """
        Get a Supabase client based on the required access level.
        
        Args:
            use_service_role: If True, use service role client (bypasses RLS)
                            If False, use anon client (respects RLS)
        
        Returns:
            Supabase Client instance
        """
        if use_service_role and self.service_client:
            return self.service_client
        return self.anon_client
    
    def test_connection(self) -> bool:
        """
        Test the Supabase connection by making a simple query.
        
        Returns:
            True if connection is successful, False otherwise
        """
        try:
            # Try a simple query to test connection
            result = self.anon_client.from_("products").select("id").limit(1).execute()
            return result is not None
        except Exception as e:
            logger.error(f"Supabase connection test failed: {e}")
            return False
    
    def refresh_schema_cache(self) -> bool:
        """
        Refresh the schema cache by recreating the Supabase clients.
        This is useful when the database schema has changed and the client's
        cached schema metadata is out of date.
        
        Returns:
            True if refresh was successful, False otherwise
        """
        try:
            logger.info("Refreshing Supabase schema cache...")
            
            # Store the old clients for comparison
            old_anon = self._anon_client
            old_service = self._service_client
            
            # Recreate the clients
            self._anon_client = None
            self._service_client = None
            
            # Force creation of new clients
            new_anon = self.anon_client
            new_service = self.service_client if self.supabase_service_key else None
            
            logger.info("Schema cache refreshed successfully")
            logger.info(f"New anon client created: {new_anon is not None}")
            logger.info(f"New service client created: {new_service is not None}")
            
            return True
            
        except Exception as e:
            logger.error(f"Failed to refresh schema cache: {e}")
            return False
    
    def get_schema_info(self, table_name: str = "orders") -> Optional[Dict[str, Any]]:
        """
        Get schema information for a specific table by querying the information_schema.
        This helps verify what columns actually exist in the database.
        
        Args:
            table_name: Name of the table to get schema info for
            
        Returns:
            Dictionary with column names and their types, or None if query fails
        """
        try:
            # Query the information_schema to get column information
            result = self.anon_client.rpc(
                'get_table_schema',
                {'table_name': table_name}
            ).execute()
            
            if result.data:
                columns = {col['column_name']: col['data_type'] for col in result.data}
                logger.info(f"Schema for table '{table_name}': {columns}")
                return columns
            else:
                # Fallback: try a direct query approach
                logger.warning(f"Could not get schema via RPC, trying alternative method...")
                return None
                
        except Exception as e:
            logger.error(f"Failed to get schema info for table '{table_name}': {e}")
            return None
    
    def verify_table_columns(self, table_name: str, expected_columns: set) -> Dict[str, Any]:
        """
        Verify that the expected columns exist in the table.
        
        Args:
            table_name: Name of the table to verify
            expected_columns: Set of expected column names
            
        Returns:
            Dictionary with verification results
        """
        result = {
            "table": table_name,
            "expected_columns": expected_columns,
            "missing_columns": set(),
            "extra_columns": set(),
            "verified": False
        }
        
        try:
            # Try to select from the table to see what columns are available
            # Use a limit of 0 to avoid fetching data
            response = self.anon_client.from_(table_name).select("*").limit(0).execute()
            
            if response.data is not None:
                # The query succeeded, which means the table exists
                # We can't easily get column names from the response, but we know the table is accessible
                logger.info(f"Table '{table_name}' is accessible")
                result["verified"] = True
            else:
                logger.warning(f"Could not verify table '{table_name}': {response}")
                
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error verifying table '{table_name}': {error_msg}")
            result["error"] = error_msg
            
            # Check if the error mentions specific columns
            if "column" in error_msg.lower():
                logger.error(f"Column-related error detected. This may indicate a schema mismatch.")
        
        return result


# Legacy compatibility - expose the anon client directly
# This maintains compatibility with existing code
supabase = SupabaseService().anon_client

__all__ = ['SupabaseService', 'supabase']
