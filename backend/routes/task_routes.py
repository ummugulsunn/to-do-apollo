"""Task management routes for CRUD operations within projects."""

from flask import Blueprint, request, jsonify
from extensions import db
from models.task import Task
from models.project import Project
from middleware.auth_middleware import auth_required, project_owner_required, task_owner_required
from middleware.validation import validate_json_request, InputValidator
from middleware.security_middleware import rate_limit


# Create task blueprint
task_bp = Blueprint('tasks', __name__, url_prefix='/api')


@task_bp.route('/projects/<int:project_id>/tasks', methods=['GET'])
@auth_required
@project_owner_required
@rate_limit(limit=100, window=60, per='user')  # 100 requests per minute per user
def get_project_tasks(current_user, project, project_id):
    """
    Get all tasks for a specific project.
    
    Returns:
        JSON response with project's tasks
    """
    try:
        # Get project tasks ordered by creation date (newest first)
        tasks = Task.query.filter_by(project_id=project_id)\
                         .order_by(Task.created_at.desc())\
                         .all()
        
        # Convert tasks to dictionary format
        tasks_data = [task.to_dict() for task in tasks]
        
        return jsonify({
            'error': False,
            'message': 'Tasks retrieved successfully',
            'data': {
                'tasks': tasks_data,
                'count': len(tasks_data),
                'project': {
                    'id': project.id,
                    'name': project.name
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': 'An error occurred retrieving tasks',
            'code': 'TASK_RETRIEVAL_ERROR'
        }), 500


@task_bp.route('/projects/<int:project_id>/tasks', methods=['POST'])
@auth_required
@project_owner_required
@rate_limit(limit=30, window=60, per='user')  # 30 task creations per minute per user
@validate_json_request(
    required_fields={
        'description': InputValidator.validate_task_description
    },
    optional_fields={
        'priority': InputValidator.validate_priority,
        'due_date': InputValidator.validate_due_date
    }
)
def create_task(current_user, project, project_id, validated_data):
    """
    Create a new task within a project.
    
    Expected JSON payload:
    {
        "description": "string"  # Task description (required)
    }
    
    Returns:
        JSON response with created task data
    """
    try:
        # Get validated data from decorator
        description = validated_data['description']
        priority = validated_data.get('priority', 'medium')
        due_date = validated_data.get('due_date')
        
        # Create new task
        task = Task(description=description, project_id=project_id, priority=priority, due_date=due_date)
        
        # Save to database
        db.session.add(task)
        db.session.commit()
        
        return jsonify({
            'error': False,
            'message': 'Task created successfully',
            'data': {
                'task': task.to_dict()
            }
        }), 201
        
    except Exception as e:
        # Rollback transaction on error
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': 'An error occurred creating the task',
            'code': 'TASK_CREATION_ERROR'
        }), 500


@task_bp.route('/tasks/<int:task_id>', methods=['PUT'])
@auth_required
@task_owner_required
@rate_limit(limit=50, window=60, per='user')  # 50 updates per minute per user
@validate_json_request(
    optional_fields={
        'is_completed': lambda x: InputValidator.validate_boolean(x, 'is_completed'),
        'description': InputValidator.validate_task_description,
        'priority': InputValidator.validate_priority,
        'due_date': InputValidator.validate_due_date
    }
)
def update_task(current_user, task, task_id, validated_data):
    """
    Update an existing task (primarily for status changes).
    
    Expected JSON payload:
    {
        "is_completed": boolean,  # Task completion status (optional)
        "description": "string"   # Task description (optional)
    }
    
    Returns:
        JSON response with updated task data
    """
    try:
        # Get validated data from decorator
        # Update fields if provided
        if 'is_completed' in validated_data:
            task.is_completed = validated_data['is_completed']
        
        if 'description' in validated_data:
            task.description = validated_data['description']
        
        if 'priority' in validated_data:
            task.priority = validated_data['priority']
        
        if 'due_date' in validated_data:
            task.due_date = validated_data['due_date']
        
        # Check if any updates were made
        if not validated_data:
            return jsonify({
                'error': True,
                'message': 'No valid fields provided for update',
                'code': 'NO_UPDATE_FIELDS'
            }), 400
        
        # Save to database
        db.session.commit()
        
        return jsonify({
            'error': False,
            'message': 'Task updated successfully',
            'data': {
                'task': task.to_dict()
            }
        }), 200
        
    except Exception as e:
        # Rollback transaction on error
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': 'An error occurred updating the task',
            'code': 'TASK_UPDATE_ERROR'
        }), 500


@task_bp.route('/tasks/<int:task_id>', methods=['DELETE'])
@auth_required
@task_owner_required
@rate_limit(limit=20, window=60, per='user')  # 20 deletions per minute per user
def delete_task(current_user, task, task_id):
    """
    Delete an existing task.
    
    Returns:
        JSON response confirming deletion
    """
    try:
        # Delete task
        db.session.delete(task)
        db.session.commit()
        
        return jsonify({
            'error': False,
            'message': 'Task deleted successfully'
        }), 200
        
    except Exception as e:
        # Rollback transaction on error
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': 'An error occurred deleting the task',
            'code': 'TASK_DELETION_ERROR'
        }), 500


@task_bp.route('/tasks/<int:task_id>', methods=['GET'])
@auth_required
@task_owner_required
@rate_limit(limit=100, window=60, per='user')  # 100 requests per minute per user
def get_task(current_user, task, task_id):
    """
    Get a specific task.
    
    Returns:
        JSON response with task data
    """
    try:
        return jsonify({
            'error': False,
            'message': 'Task retrieved successfully',
            'data': {
                'task': task.to_dict()
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': 'An error occurred retrieving the task',
            'code': 'TASK_RETRIEVAL_ERROR'
        }), 500