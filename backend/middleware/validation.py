"""Input validation and sanitization utilities."""

import re
from flask import request, jsonify
from functools import wraps
import html
import bleach


class ValidationError(Exception):
    """Custom exception for validation errors."""
    
    def __init__(self, message, field_errors=None):
        self.message = message
        self.field_errors = field_errors or {}
        super().__init__(self.message)


class InputValidator:
    """Input validation and sanitization utilities."""
    
    # Common regex patterns
    EMAIL_PATTERN = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    USERNAME_PATTERN = re.compile(r'^[a-zA-Z0-9_-]{3,30}$')
    
    # Allowed HTML tags for rich text (if needed in future)
    ALLOWED_TAGS = ['b', 'i', 'u', 'em', 'strong', 'p', 'br']
    
    @staticmethod
    def sanitize_string(value, max_length=None, allow_html=False):
        """
        Sanitize string input.
        
        Args:
            value (str): Input string
            max_length (int): Maximum allowed length
            allow_html (bool): Whether to allow HTML tags
        
        Returns:
            str: Sanitized string
        
        Raises:
            ValidationError: If validation fails
        """
        if not isinstance(value, str):
            raise ValidationError("Value must be a string")
        
        # Strip whitespace
        value = value.strip()
        
        # Check length
        if max_length and len(value) > max_length:
            raise ValidationError(f"Value must be {max_length} characters or less")
        
        # Sanitize HTML
        if allow_html:
            # Allow specific HTML tags and escape others
            value = bleach.clean(value, tags=InputValidator.ALLOWED_TAGS, strip=True)
        else:
            # Escape all HTML
            value = html.escape(value)
        
        return value
    
    @staticmethod
    def validate_required(value, field_name):
        """
        Validate that a field is not empty.
        
        Args:
            value: Field value
            field_name (str): Name of the field
        
        Raises:
            ValidationError: If field is empty
        """
        if not value or (isinstance(value, str) and not value.strip()):
            raise ValidationError(f"{field_name} is required")
    
    @staticmethod
    def validate_email(email):
        """
        Validate email format.
        
        Args:
            email (str): Email address
        
        Returns:
            str: Sanitized email
        
        Raises:
            ValidationError: If email format is invalid
        """
        if not email:
            raise ValidationError("Email is required")
        
        email = email.strip().lower()
        
        if not InputValidator.EMAIL_PATTERN.match(email):
            raise ValidationError("Invalid email format")
        
        if len(email) > 254:  # RFC 5321 limit
            raise ValidationError("Email address is too long")
        
        return email
    
    @staticmethod
    def validate_username(username):
        """
        Validate username format.
        
        Args:
            username (str): Username
        
        Returns:
            str: Sanitized username
        
        Raises:
            ValidationError: If username format is invalid
        """
        if not username:
            raise ValidationError("Username is required")
        
        username = username.strip()
        
        if not InputValidator.USERNAME_PATTERN.match(username):
            raise ValidationError(
                "Username must be 3-30 characters long and contain only letters, numbers, hyphens, and underscores"
            )
        
        return username
    
    @staticmethod
    def validate_password(password):
        """
        Validate password strength.
        
        Args:
            password (str): Password
        
        Returns:
            str: Password (not sanitized for security)
        
        Raises:
            ValidationError: If password is weak
        """
        if not password:
            raise ValidationError("Password is required")
        
        if len(password) < 6:
            raise ValidationError("Password must be at least 6 characters long")
        
        if len(password) > 128:
            raise ValidationError("Password must be 128 characters or less")
        
        return password
    
    @staticmethod
    def validate_project_name(name):
        """
        Validate project name.
        
        Args:
            name (str): Project name
        
        Returns:
            str: Sanitized project name
        
        Raises:
            ValidationError: If name is invalid
        """
        if not name:
            raise ValidationError("Project name is required")
        
        name = InputValidator.sanitize_string(name, max_length=200)
        
        if len(name.strip()) == 0:
            raise ValidationError("Project name cannot be empty")
        
        return name
    
    @staticmethod
    def validate_task_description(description):
        """
        Validate task description.
        
        Args:
            description (str): Task description
        
        Returns:
            str: Sanitized task description
        
        Raises:
            ValidationError: If description is invalid
        """
        if not description:
            raise ValidationError("Task description is required")
        
        description = InputValidator.sanitize_string(description, max_length=1000)
        
        if len(description.strip()) == 0:
            raise ValidationError("Task description cannot be empty")
        
        return description
    
    @staticmethod
    def validate_boolean(value, field_name):
        """
        Validate boolean value.
        
        Args:
            value: Value to validate
            field_name (str): Name of the field
        
        Returns:
            bool: Boolean value
        
        Raises:
            ValidationError: If value is not boolean
        """
        if not isinstance(value, bool):
            raise ValidationError(f"{field_name} must be a boolean value")
        
        return value
    
    @staticmethod
    def validate_priority(priority):
        """
        Validate task priority level.
        
        Args:
            priority (str): Priority level
        
        Returns:
            str: Valid priority level
        
        Raises:
            ValidationError: If priority is invalid
        """
        valid_priorities = ['high', 'medium', 'low']
        
        if not priority:
            return 'medium'  # Default priority
        
        priority = str(priority).lower().strip()
        
        if priority not in valid_priorities:
            raise ValidationError(f"Priority must be one of: {', '.join(valid_priorities)}")
        
        return priority
    
    @staticmethod
    def validate_due_date(due_date_str):
        """
        Validate and parse due date.
        
        Args:
            due_date_str (str): Date string in ISO format
        
        Returns:
            datetime: Parsed datetime object
        
        Raises:
            ValidationError: If date format is invalid
        """
        if not due_date_str:
            return None
        
        try:
            from datetime import datetime
            # Try to parse ISO format
            return datetime.fromisoformat(due_date_str.replace('Z', '+00:00'))
        except ValueError:
            raise ValidationError("Due date must be in ISO format (YYYY-MM-DDTHH:MM:SS)")
    
    @staticmethod
    def validate_integer(value, field_name, min_value=None, max_value=None):
        """
        Validate integer value.
        
        Args:
            value: Value to validate
            field_name (str): Name of the field
            min_value (int): Minimum allowed value
            max_value (int): Maximum allowed value
        
        Returns:
            int: Integer value
        
        Raises:
            ValidationError: If value is not a valid integer
        """
        try:
            value = int(value)
        except (ValueError, TypeError):
            raise ValidationError(f"{field_name} must be an integer")
        
        if min_value is not None and value < min_value:
            raise ValidationError(f"{field_name} must be at least {min_value}")
        
        if max_value is not None and value > max_value:
            raise ValidationError(f"{field_name} must be at most {max_value}")
        
        return value


def validate_json_request(required_fields=None, optional_fields=None):
    """
    Decorator to validate JSON request data.
    
    Args:
        required_fields (dict): Dictionary of required fields and their validators
        optional_fields (dict): Dictionary of optional fields and their validators
    
    Returns:
        function: Decorated function
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            try:
                # Get JSON data
                try:
                    data = request.get_json()
                except Exception:
                    return jsonify({
                        'error': True,
                        'message': 'Request body must be valid JSON',
                        'code': 'INVALID_JSON'
                    }), 400
                
                if data is None:
                    return jsonify({
                        'error': True,
                        'message': 'Request body must be JSON',
                        'code': 'INVALID_JSON'
                    }), 400
                
                validated_data = {}
                field_errors = {}
                
                # Validate required fields
                if required_fields:
                    for field_name, validator in required_fields.items():
                        try:
                            if field_name not in data:
                                raise ValidationError(f"{field_name} is required")
                            
                            validated_data[field_name] = validator(data[field_name])
                        except ValidationError as e:
                            field_errors[field_name] = str(e)
                
                # Validate optional fields
                if optional_fields:
                    for field_name, validator in optional_fields.items():
                        if field_name in data:
                            try:
                                validated_data[field_name] = validator(data[field_name])
                            except ValidationError as e:
                                field_errors[field_name] = str(e)
                
                # Return validation errors if any
                if field_errors:
                    return jsonify({
                        'error': True,
                        'message': 'Validation failed',
                        'code': 'VALIDATION_ERROR',
                        'details': field_errors
                    }), 422
                
                # Add validated data to kwargs
                kwargs['validated_data'] = validated_data
                return f(*args, **kwargs)
                
            except Exception as e:
                return jsonify({
                    'error': True,
                    'message': 'Validation error occurred',
                    'code': 'VALIDATION_SYSTEM_ERROR'
                }), 500
        
        return decorated_function
    return decorator


def sanitize_output(data):
    """
    Sanitize output data to prevent XSS attacks.
    
    Args:
        data: Data to sanitize (dict, list, or primitive)
    
    Returns:
        Sanitized data
    """
    if isinstance(data, dict):
        return {key: sanitize_output(value) for key, value in data.items()}
    elif isinstance(data, list):
        return [sanitize_output(item) for item in data]
    elif isinstance(data, str):
        return html.escape(data)
    else:
        return data