#!/usr/bin/env python3
import sys
import os

# Add backend directory to Python path
backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
sys.path.insert(0, backend_dir)

# Change to backend directory
os.chdir(backend_dir)

try:
    print("Starting backend server...")
    from app import app
    print("App imported successfully")
    
    # Run the app
    app.run(debug=True, host='0.0.0.0', port=5004)
    
except Exception as e:
    print(f"Error starting backend: {e}")
    import traceback
    traceback.print_exc()