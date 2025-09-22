"""Authentication routes for login and logout functionality."""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.auth_service import AuthService
from middleware.auth_middleware import auth_required
from middleware.security_middleware import auth_rate_limit
from middleware.validation import validate_json_request, InputValidator


# Create authentication blueprint
auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/login', methods=['POST'])
@auth_rate_limit(limit=5, window=300)  # 5 attempts per 5 minutes
@validate_json_request(
    required_fields={
        'username': InputValidator.sanitize_string,
        'password': lambda x: x  # Don't sanitize passwords
    }
)
def login(validated_data):
    """
    User login endpoint with credential validation.
    
    Expected JSON payload:
    {
        "username": "string",  # Username or email
        "password": "string"
    }
    
    Returns:
        JSON response with access token or error message
    """
    try:
        # Get validated data from decorator
        username = validated_data['username'].strip()
        password = validated_data['password']
        
        # Authenticate user
        user = AuthService.authenticate_user(username, password)
        
        if not user:
            return jsonify({
                'error': True,
                'message': 'Invalid username or password',
                'code': 'INVALID_CREDENTIALS'
            }), 401
        
        # Generate JWT token
        access_token = AuthService.generate_jwt_token(user.id)
        
        return jsonify({
            'error': False,
            'message': 'Login successful',
            'data': {
                'token': access_token,
                'user': user.to_dict()
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': 'An error occurred during login',
            'code': 'LOGIN_ERROR'
        }), 500


@auth_bp.route('/logout', methods=['POST'])
@auth_required
def logout(current_user):
    """
    User logout endpoint.
    
    Note: With JWT tokens, logout is primarily handled on the client side
    by removing the token. This endpoint serves as a confirmation.
    
    Returns:
        JSON response confirming logout
    """
    try:
        return jsonify({
            'error': False,
            'message': 'Logout successful'
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': 'An error occurred during logout',
            'code': 'LOGOUT_ERROR'
        }), 500


@auth_bp.route('/me', methods=['GET'])
@auth_required
def get_current_user(current_user):
    """
    Get current authenticated user information.
    
    Returns:
        JSON response with current user data
    """
    try:
        return jsonify({
            'error': False,
            'message': 'User retrieved successfully',
            'data': {
                'user': current_user.to_dict()
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': 'An error occurred retrieving user information',
            'code': 'USER_RETRIEVAL_ERROR'
        }), 500