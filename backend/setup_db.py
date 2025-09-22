#!/usr/bin/env python3
"""Database setup script for the todo application."""

import sys
import os

# Add the backend directory to the Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import setup_database

if __name__ == '__main__':
    print("Todo App Database Setup")
    print("=" * 30)
    
    try:
        setup_database()
        print("\n✅ Database setup completed successfully!")
        print("\nTest users created:")
        print("  - admin / admin")
        print("  - user1 / password") 
        print("  - user2 / password")
        
    except Exception as e:
        print(f"\n❌ Database setup failed: {e}")
        sys.exit(1)