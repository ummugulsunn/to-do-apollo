"""Authentication middleware for protecting routes and validating ownership."""

from functools import wraps
from flask import jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User
from models.project import Project
from models.task import Task


def auth_required(f):
    """
    Decorator to require JWT authentication for routes.
    Adds current_user to the function arguments.
    """
    @wraps(f)
    @jwt_required()
    def decorated_function(*args, **kwargs):
        try:
            user_id = get_jwt_identity()
            current_user = User.query.get(int(user_id))
            
            if not current_user:
                return jsonify({
                    'error': True,
                    'message': 'User not found',
                    'code': 'USER_NOT_FOUND'
                }), 401
            
            # Add current_user to kwargs
            kwargs['current_user'] = current_user
            return f(*args, **kwargs)
            
        except Exception as e:
            return jsonify({
                'error': True,
                'message': 'Authentication failed',
                'code': 'AUTH_FAILED'
            }), 401
    
    return decorated_function


def project_owner_required(f):
    """
    Decorator to require project ownership for routes.
    Must be used with auth_required decorator.
    Expects project_id in route parameters.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        current_user = kwargs.get('current_user')
        project_id = kwargs.get('project_id')
        
        if not current_user:
            return jsonify({
                'error': True,
                'message': 'Authentication required',
                'code': 'AUTH_REQUIRED'
            }), 401
        
        if not project_id:
            return jsonify({
                'error': True,
                'message': 'Project ID required',
                'code': 'PROJECT_ID_REQUIRED'
            }), 400
        
        # Check if project exists and user owns it
        project = Project.query.filter_by(
            id=project_id,
            user_id=current_user.id
        ).first()
        
        if not project:
            return jsonify({
                'error': True,
                'message': 'Project not found or access denied',
                'code': 'PROJECT_ACCESS_DENIED'
            }), 403
        
        # Add project to kwargs
        kwargs['project'] = project
        return f(*args, **kwargs)
    
    return decorated_function


def task_owner_required(f):
    """
    Decorator to require task ownership for routes.
    Must be used with auth_required decorator.
    Expects task_id in route parameters.
    Validates ownership through project ownership.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        current_user = kwargs.get('current_user')
        task_id = kwargs.get('task_id')
        
        if not current_user:
            return jsonify({
                'error': True,
                'message': 'Authentication required',
                'code': 'AUTH_REQUIRED'
            }), 401
        
        if not task_id:
            return jsonify({
                'error': True,
                'message': 'Task ID required',
                'code': 'TASK_ID_REQUIRED'
            }), 400
        
        # Check if task exists and user owns it through project ownership
        task = Task.query.join(Project).filter(
            Task.id == task_id,
            Project.user_id == current_user.id
        ).first()
        
        if not task:
            return jsonify({
                'error': True,
                'message': 'Task not found or access denied',
                'code': 'TASK_ACCESS_DENIED'
            }), 403
        
        # Add task to kwargs
        kwargs['task'] = task
        return f(*args, **kwargs)
    
    return decorated_function