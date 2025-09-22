"""
Todo Application - Main Flask Application Entry Point

This module initializes and configures the Flask application with all necessary
extensions, middleware, and route blueprints. It serves as the central configuration
point for the entire backend API.

Key Features:
- JWT-based authentication system
- SQLAlchemy ORM with SQLite database
- Comprehensive error handling and security middleware
- Rate limiting and input validation
- CORS support for frontend integration
- Automatic database initialization and test user seeding

Author: Todo App Development Team
Version: 1.0.0
"""

from flask import Flask
import os
import logging
from extensions import db, jwt, error_handler, security_middleware

# Initialize Flask application instance
app = Flask(__name__)

# ============================================================================
# APPLICATION CONFIGURATION
# ============================================================================

# Core Flask configuration with environment variable fallbacks
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///todo_app.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False  # Disable event system for performance

# JWT (JSON Web Token) configuration for secure authentication
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'jwt-secret-change-in-production')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 3600  # Token expires after 1 hour
app.config['JWT_ALGORITHM'] = 'HS256'  # Use HMAC SHA-256 for token signing

# ============================================================================
# LOGGING CONFIGURATION
# ============================================================================

# Configure application logging for debugging and monitoring
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s %(levelname)s %(name)s %(message)s'
)

# ============================================================================
# EXTENSION INITIALIZATION
# ============================================================================

# Initialize Flask extensions with the application instance
# Order matters here - some extensions depend on others
db.init_app(app)                    # Database ORM initialization
jwt.init_app(app)                   # JWT token management
error_handler.init_app(app)         # Global error handling middleware
security_middleware.init_app(app)   # Security headers and rate limiting

# ============================================================================
# MODEL IMPORTS
# ============================================================================

# Import database models after db initialization to prevent circular imports
# These imports register the models with SQLAlchemy
from models.user import User
from models.project import Project
from models.task import Task

# ============================================================================
# ROUTE BLUEPRINT REGISTRATION
# ============================================================================

# Import and register API route blueprints
# Each blueprint handles a specific domain of functionality
from routes.auth_routes import auth_bp      # Authentication endpoints (/api/auth/*)
from routes.project_routes import project_bp # Project management (/api/projects/*)
from routes.task_routes import task_bp       # Task management (/api/tasks/*, /api/projects/*/tasks)
from routes.export_routes import export_bp  # Export/Import functionality (/api/export/*)

# Register blueprints with the Flask application
app.register_blueprint(auth_bp)
app.register_blueprint(project_bp)
app.register_blueprint(task_bp)
app.register_blueprint(export_bp)

# ============================================================================
# DATABASE INITIALIZATION AND SEEDING
# ============================================================================

# Import authentication service for database seeding
from services.auth_service import AuthService

# ============================================================================
# APPLICATION STARTUP
# ============================================================================

if __name__ == '__main__':
    """
    Application entry point when run directly (not through WSGI server).
    
    This block handles:
    1. Database table creation
    2. Test user seeding for development
    3. Development server startup
    
    Note: In production, use a proper WSGI server like Gunicorn
    """
    
    # Initialize database tables and seed test data
    with app.app_context():
        # Create all database tables based on model definitions
        db.create_all()
        
        # Seed the database with test users for development and testing
        # Creates: admin/admin, user1/password, user2/password
        AuthService.seed_test_users()
        
        # Log successful initialization
        app.logger.info("Database initialized and test users seeded successfully")
    
    # Start the Flask development server
    # Configuration:
    # - debug=True: Enable auto-reload and detailed error pages
    # - host='0.0.0.0': Accept connections from any IP (useful for Docker/networking)
    # - port=5001: Use port 5001 to avoid conflicts with other services
    app.run(debug=True, host='0.0.0.0', port=5003)