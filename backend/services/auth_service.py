"""
Authentication Service Module

This module provides comprehensive authentication services for the Todo Application,
including user authentication, JWT token management, and test user seeding.

Key Features:
- Secure password verification using Werkzeug's password hashing
- JWT token generation with configurable expiration
- Flexible user lookup by username or email
- Automatic test user seeding for development and demonstration
- Current user retrieval from JWT context

Security Considerations:
- Passwords are never stored in plain text
- JWT tokens have limited lifespan (1 hour default)
- User lookup supports both username and email for flexibility
- Proper error handling prevents information leakage

Author: Todo App Development Team
Version: 1.0.0
"""

from datetime import datetime, timedelta
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import check_password_hash
from models.user import User
from extensions import db


class AuthService:
    """
    Authentication service class providing static methods for user authentication
    and JWT token management.
    
    This service acts as the central point for all authentication-related operations,
    ensuring consistent security practices across the application.
    """
    
    @staticmethod
    def authenticate_user(username, password):
        """
        Authenticate a user using username/email and password combination.
        
        This method performs secure user authentication by:
        1. Looking up the user by username OR email (flexible login)
        2. Verifying the password using secure hash comparison
        3. Returning the user object if authentication succeeds
        
        Args:
            username (str): Username or email address for login
            password (str): Plain text password (will be hashed for comparison)
            
        Returns:
            User: User object if authentication successful
            None: If authentication fails (user not found or wrong password)
            
        Security Notes:
            - Uses constant-time password comparison to prevent timing attacks
            - Supports login with either username or email for user convenience
            - Does not reveal whether username or password was incorrect
        """
        # Query database for user by username OR email
        # This allows users to log in with either credential type
        user = User.query.filter(
            (User.username == username) | (User.email == username)
        ).first()
        
        # Verify user exists and password is correct
        # User.check_password() uses Werkzeug's secure password verification
        if user and user.check_password(password):
            return user
        
        # Return None for any authentication failure
        # This prevents information leakage about valid usernames
        return None
    
    @staticmethod
    def generate_jwt_token(user_id):
        """
        Generate a JWT access token for an authenticated user.
        
        Creates a signed JWT token containing the user ID as the identity claim.
        The token includes an expiration time for security purposes.
        
        Args:
            user_id (int): Unique identifier of the authenticated user
            
        Returns:
            str: Signed JWT access token that can be used for API authentication
            
        Token Properties:
            - Contains user ID as the identity claim
            - Expires after 1 hour for security
            - Signed with application's JWT secret key
            - Uses HS256 algorithm for signing
            
        Usage:
            Include the returned token in API requests as:
            Authorization: Bearer <token>
        """
        # Set token expiration to 1 hour from now
        # This balances security (short-lived tokens) with user experience
        expires = timedelta(hours=1)
        
        # Create and return the JWT token
        # Identity is stored as string for JSON compatibility
        return create_access_token(
            identity=str(user_id),
            expires_delta=expires
        )
    
    @staticmethod
    def get_current_user():
        """
        Retrieve the current authenticated user from JWT token context.
        
        This method extracts the user ID from the current JWT token and
        fetches the corresponding user object from the database.
        
        Returns:
            User: Current authenticated user object
            None: If no valid token or user not found
            
        Usage:
            This method should be called within a JWT-protected route context.
            It automatically handles token validation and user lookup.
            
        Error Handling:
            - Returns None if JWT token is invalid or expired
            - Returns None if user ID from token doesn't exist in database
            - Gracefully handles any database or JWT-related exceptions
        """
        try:
            # Extract user ID from current JWT token
            user_id = get_jwt_identity()
            
            if user_id:
                # Convert string ID back to integer and fetch user
                return User.query.get(int(user_id))
        except Exception:
            # Silently handle any JWT or database errors
            # This prevents sensitive error information from leaking
            pass
        
        return None
    
    @staticmethod
    def seed_test_users():
        """
        Create default test users for development and demonstration purposes.
        
        This method creates a set of predefined test users that can be used
        for development, testing, and demonstration of the application.
        It only creates users that don't already exist in the database.
        
        Test Users Created:
            - admin/admin: Administrator account for full access testing
            - user1/password: Standard user account for basic functionality testing
            - user2/password: Additional user for multi-user scenario testing
            
        Database Safety:
            - Checks for existing users before creation (prevents duplicates)
            - Uses database transactions with rollback on errors
            - Provides feedback on success or failure
            
        Usage:
            Typically called during application startup or database initialization.
            Safe to call multiple times - will not create duplicate users.
        """
        # Define test user data with realistic but simple credentials
        test_users = [
            {
                'username': 'admin', 
                'email': 'admin@example.com', 
                'password': 'admin'
            },
            {
                'username': 'user1', 
                'email': 'user1@example.com', 
                'password': 'password'
            },
            {
                'username': 'user2', 
                'email': 'user2@example.com', 
                'password': 'password'
            }
        ]
        
        # Process each test user
        for user_data in test_users:
            # Check if user already exists by username OR email
            # This prevents duplicate users even if only one field matches
            existing_user = User.query.filter(
                (User.username == user_data['username']) | 
                (User.email == user_data['email'])
            ).first()
            
            # Only create user if they don't already exist
            if not existing_user:
                # Create new user instance
                # The User model will automatically hash the password
                user = User(
                    username=user_data['username'],
                    email=user_data['email'],
                    password=user_data['password']  # Will be hashed by User model
                )
                db.session.add(user)
        
        # Commit all new users in a single transaction
        try:
            db.session.commit()
            print("Test users seeded successfully")
        except Exception as e:
            # Rollback transaction on any error to maintain database consistency
            db.session.rollback()
            print(f"Error seeding test users: {e}")