"""Security middleware for CORS, headers, and rate limiting."""

from flask import request, jsonify, g
from flask_cors import CORS
from functools import wraps
import time
from collections import defaultdict, deque
import threading


class SecurityMiddleware:
    """Security middleware for handling CORS, headers, and rate limiting."""
    
    def __init__(self, app=None):
        self.app = app
        self.rate_limiter = RateLimiter()
        if app is not None:
            self.init_app(app)
    
    def init_app(self, app):
        """Initialize security middleware with Flask app."""
        # Configure CORS with secure settings
        CORS(app, 
             origins=['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001'],  # Frontend origins
             methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
             allow_headers=['Content-Type', 'Authorization', 'X-Requested-With'],
             supports_credentials=True,
             max_age=86400)  # Cache preflight for 24 hours
        
        # Add security headers middleware
        app.before_request(self.add_security_headers)
        app.after_request(self.add_response_headers)
    
    def add_security_headers(self):
        """Add security headers to requests."""
        # Skip for OPTIONS requests (CORS preflight)
        if request.method == 'OPTIONS':
            return
        
        # Add request timestamp for rate limiting
        g.request_start_time = time.time()
    
    def add_response_headers(self, response):
        """Add security headers to responses."""
        # Security headers
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-XSS-Protection'] = '1; mode=block'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        response.headers['Content-Security-Policy'] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: https:; "
            "connect-src 'self' http://localhost:* http://127.0.0.1:*; "
            "font-src 'self'; "
            "object-src 'none'; "
            "base-uri 'self'; "
            "form-action 'self'"
        )
        
        # Cache control for API responses
        if request.path.startswith('/api/'):
            response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
            response.headers['Pragma'] = 'no-cache'
            response.headers['Expires'] = '0'
        
        return response


class RateLimiter:
    """Thread-safe rate limiter for API endpoints."""
    
    def __init__(self):
        self.requests = defaultdict(deque)
        self.lock = threading.Lock()
    
    def is_allowed(self, identifier, limit, window_seconds):
        """
        Check if request is allowed based on rate limit.
        
        Args:
            identifier (str): Unique identifier (IP address, user ID, etc.)
            limit (int): Maximum number of requests allowed
            window_seconds (int): Time window in seconds
        
        Returns:
            bool: True if request is allowed, False otherwise
        """
        with self.lock:
            now = time.time()
            window_start = now - window_seconds
            
            # Clean old requests outside the window
            while self.requests[identifier] and self.requests[identifier][0] < window_start:
                self.requests[identifier].popleft()
            
            # Check if limit is exceeded
            if len(self.requests[identifier]) >= limit:
                return False
            
            # Add current request
            self.requests[identifier].append(now)
            return True
    
    def get_remaining_requests(self, identifier, limit, window_seconds):
        """
        Get remaining requests for the identifier.
        
        Args:
            identifier (str): Unique identifier
            limit (int): Maximum number of requests allowed
            window_seconds (int): Time window in seconds
        
        Returns:
            int: Number of remaining requests
        """
        with self.lock:
            now = time.time()
            window_start = now - window_seconds
            
            # Clean old requests outside the window
            while self.requests[identifier] and self.requests[identifier][0] < window_start:
                self.requests[identifier].popleft()
            
            return max(0, limit - len(self.requests[identifier]))
    
    def get_reset_time(self, identifier, window_seconds):
        """
        Get time when rate limit resets for the identifier.
        
        Args:
            identifier (str): Unique identifier
            window_seconds (int): Time window in seconds
        
        Returns:
            float: Timestamp when rate limit resets
        """
        with self.lock:
            if not self.requests[identifier]:
                return time.time()
            
            return self.requests[identifier][0] + window_seconds


# Global rate limiter instance
rate_limiter = RateLimiter()


def rate_limit(limit=60, window=60, per='ip'):
    """
    Rate limiting decorator.
    
    Args:
        limit (int): Maximum number of requests
        window (int): Time window in seconds
        per (str): Rate limit per 'ip' or 'user'
    
    Returns:
        function: Decorated function
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Determine identifier based on 'per' parameter
            if per == 'ip':
                identifier = request.remote_addr or 'unknown'
            elif per == 'user':
                # Try to get user from kwargs (set by auth middleware)
                current_user = kwargs.get('current_user')
                if current_user:
                    identifier = f"user_{current_user.id}"
                else:
                    identifier = request.remote_addr or 'unknown'
            else:
                identifier = request.remote_addr or 'unknown'
            
            # Check rate limit
            if not rate_limiter.is_allowed(identifier, limit, window):
                reset_time = rate_limiter.get_reset_time(identifier, window)
                
                return jsonify({
                    'error': True,
                    'message': 'Rate limit exceeded',
                    'code': 'RATE_LIMIT_EXCEEDED',
                    'details': {
                        'limit': limit,
                        'window': window,
                        'reset_time': int(reset_time),
                        'retry_after': int(reset_time - time.time())
                    }
                }), 429
            
            # Add rate limit headers to response
            remaining = rate_limiter.get_remaining_requests(identifier, limit, window)
            reset_time = rate_limiter.get_reset_time(identifier, window)
            
            response = f(*args, **kwargs)
            
            # If response is a tuple (response, status_code), handle it
            if isinstance(response, tuple):
                response_obj, status_code = response
                if hasattr(response_obj, 'headers'):
                    response_obj.headers['X-RateLimit-Limit'] = str(limit)
                    response_obj.headers['X-RateLimit-Remaining'] = str(remaining)
                    response_obj.headers['X-RateLimit-Reset'] = str(int(reset_time))
                return response_obj, status_code
            else:
                if hasattr(response, 'headers'):
                    response.headers['X-RateLimit-Limit'] = str(limit)
                    response.headers['X-RateLimit-Remaining'] = str(remaining)
                    response.headers['X-RateLimit-Reset'] = str(int(reset_time))
                return response
        
        return decorated_function
    return decorator


def auth_rate_limit(limit=5, window=300):
    """
    Specific rate limiter for authentication endpoints.
    More restrictive than general rate limiting.
    
    Args:
        limit (int): Maximum number of auth attempts (default: 5)
        window (int): Time window in seconds (default: 300 = 5 minutes)
    
    Returns:
        function: Rate limit decorator
    """
    return rate_limit(limit=limit, window=window, per='ip')