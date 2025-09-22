"""Comprehensive error handling middleware for the Flask application."""

from flask import jsonify, request
from werkzeug.exceptions import HTTPException
import logging
import traceback


class ErrorHandler:
    """Centralized error handling for the application."""
    
    def __init__(self, app=None):
        self.app = app
        if app is not None:
            self.init_app(app)
    
    def init_app(self, app):
        """Initialize error handlers with Flask app."""
        app.register_error_handler(400, self.handle_bad_request)
        app.register_error_handler(401, self.handle_unauthorized)
        app.register_error_handler(403, self.handle_forbidden)
        app.register_error_handler(404, self.handle_not_found)
        app.register_error_handler(405, self.handle_method_not_allowed)
        app.register_error_handler(422, self.handle_unprocessable_entity)
        app.register_error_handler(429, self.handle_rate_limit_exceeded)
        app.register_error_handler(500, self.handle_internal_server_error)
        app.register_error_handler(Exception, self.handle_generic_exception)
    
    @staticmethod
    def handle_bad_request(error):
        """Handle 400 Bad Request errors."""
        return jsonify({
            'error': True,
            'message': 'Bad request - invalid input data',
            'code': 'BAD_REQUEST',
            'details': getattr(error, 'description', 'Invalid request format or parameters')
        }), 400
    
    @staticmethod
    def handle_unauthorized(error):
        """Handle 401 Unauthorized errors."""
        return jsonify({
            'error': True,
            'message': 'Authentication required',
            'code': 'UNAUTHORIZED',
            'details': 'Please provide valid authentication credentials'
        }), 401
    
    @staticmethod
    def handle_forbidden(error):
        """Handle 403 Forbidden errors."""
        return jsonify({
            'error': True,
            'message': 'Access denied',
            'code': 'FORBIDDEN',
            'details': 'You do not have permission to access this resource'
        }), 403
    
    @staticmethod
    def handle_not_found(error):
        """Handle 404 Not Found errors."""
        return jsonify({
            'error': True,
            'message': 'Resource not found',
            'code': 'NOT_FOUND',
            'details': f'The requested resource at {request.path} was not found'
        }), 404
    
    @staticmethod
    def handle_method_not_allowed(error):
        """Handle 405 Method Not Allowed errors."""
        return jsonify({
            'error': True,
            'message': 'Method not allowed',
            'code': 'METHOD_NOT_ALLOWED',
            'details': f'The {request.method} method is not allowed for {request.path}'
        }), 405
    
    @staticmethod
    def handle_unprocessable_entity(error):
        """Handle 422 Unprocessable Entity errors."""
        return jsonify({
            'error': True,
            'message': 'Validation failed',
            'code': 'VALIDATION_ERROR',
            'details': getattr(error, 'description', 'Request data failed validation')
        }), 422
    
    @staticmethod
    def handle_rate_limit_exceeded(error):
        """Handle 429 Rate Limit Exceeded errors."""
        return jsonify({
            'error': True,
            'message': 'Rate limit exceeded',
            'code': 'RATE_LIMIT_EXCEEDED',
            'details': 'Too many requests. Please try again later.'
        }), 429
    
    @staticmethod
    def handle_internal_server_error(error):
        """Handle 500 Internal Server Error."""
        # Log the full error for debugging
        logging.error(f"Internal server error: {str(error)}")
        logging.error(traceback.format_exc())
        
        return jsonify({
            'error': True,
            'message': 'Internal server error',
            'code': 'INTERNAL_SERVER_ERROR',
            'details': 'An unexpected error occurred. Please try again later.'
        }), 500
    
    @staticmethod
    def handle_generic_exception(error):
        """Handle any unhandled exceptions."""
        # Log the full error for debugging
        logging.error(f"Unhandled exception: {str(error)}")
        logging.error(traceback.format_exc())
        
        # If it's an HTTP exception, let it be handled normally
        if isinstance(error, HTTPException):
            return error
        
        # For any other exception, return a generic 500 error
        return jsonify({
            'error': True,
            'message': 'An unexpected error occurred',
            'code': 'UNEXPECTED_ERROR',
            'details': 'Please try again later or contact support if the problem persists.'
        }), 500


def create_validation_error(message, field_errors=None):
    """
    Create a standardized validation error response.
    
    Args:
        message (str): General error message
        field_errors (dict): Dictionary of field-specific errors
    
    Returns:
        tuple: JSON response and status code
    """
    error_response = {
        'error': True,
        'message': message,
        'code': 'VALIDATION_ERROR'
    }
    
    if field_errors:
        error_response['details'] = field_errors
    
    return jsonify(error_response), 422


def create_error_response(message, code, status_code=400, details=None):
    """
    Create a standardized error response.
    
    Args:
        message (str): Error message
        code (str): Error code
        status_code (int): HTTP status code
        details (str|dict): Additional error details
    
    Returns:
        tuple: JSON response and status code
    """
    error_response = {
        'error': True,
        'message': message,
        'code': code
    }
    
    if details:
        error_response['details'] = details
    
    return jsonify(error_response), status_code