"""Flask extensions initialization."""

from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from middleware.error_handler import ErrorHandler
from middleware.security_middleware import SecurityMiddleware

# Initialize extensions
db = SQLAlchemy()
jwt = JWTManager()
error_handler = ErrorHandler()
security_middleware = SecurityMiddleware()