"""Project management routes for CRUD operations."""

from flask import Blueprint, request, jsonify
from extensions import db
from models.project import Project
from middleware.auth_middleware import auth_required, project_owner_required
from middleware.validation import validate_json_request, InputValidator
from middleware.security_middleware import rate_limit


# Create project blueprint
project_bp = Blueprint('projects', __name__, url_prefix='/api/projects')


@project_bp.route('', methods=['GET'])
@auth_required
@rate_limit(limit=100, window=60, per='user')  # 100 requests per minute per user
def get_projects(current_user):
    """
    Get all projects for the authenticated user.
    
    Returns:
        JSON response with user's projects
    """
    try:
        # Get user's projects ordered by creation date (newest first)
        projects = Project.query.filter_by(user_id=current_user.id)\
                               .order_by(Project.created_at.desc())\
                               .all()
        
        # Convert projects to dictionary format
        projects_data = [project.to_dict() for project in projects]
        
        return jsonify({
            'error': False,
            'message': 'Projects retrieved successfully',
            'data': {
                'projects': projects_data,
                'count': len(projects_data)
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': 'An error occurred retrieving projects',
            'code': 'PROJECT_RETRIEVAL_ERROR'
        }), 500


@project_bp.route('', methods=['POST'])
@auth_required
@rate_limit(limit=20, window=60, per='user')  # 20 project creations per minute per user
@validate_json_request(
    required_fields={
        'name': InputValidator.validate_project_name
    }
)
def create_project(current_user, validated_data):
    """
    Create a new project for the authenticated user.
    
    Expected JSON payload:
    {
        "name": "string"  # Project name (required)
    }
    
    Returns:
        JSON response with created project data
    """
    try:
        # Get validated data from decorator
        name = validated_data['name']
        
        # Check if user already has a project with this name
        existing_project = Project.query.filter_by(
            user_id=current_user.id,
            name=name
        ).first()
        
        if existing_project:
            return jsonify({
                'error': True,
                'message': 'A project with this name already exists',
                'code': 'PROJECT_NAME_EXISTS',
                'details': {
                    'name': 'A project with this name already exists'
                }
            }), 400
        
        # Create new project
        project = Project(name=name, user_id=current_user.id)
        
        # Save to database
        db.session.add(project)
        db.session.commit()
        
        return jsonify({
            'error': False,
            'message': 'Project created successfully',
            'data': {
                'project': project.to_dict()
            }
        }), 201
        
    except Exception as e:
        # Rollback transaction on error
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': 'An error occurred creating the project',
            'code': 'PROJECT_CREATION_ERROR'
        }), 500


@project_bp.route('/<int:project_id>', methods=['PUT'])
@auth_required
@project_owner_required
@rate_limit(limit=30, window=60, per='user')  # 30 updates per minute per user
@validate_json_request(
    required_fields={
        'name': InputValidator.validate_project_name
    }
)
def update_project(current_user, project, project_id, validated_data):
    """
    Update an existing project.
    
    Expected JSON payload:
    {
        "name": "string"  # New project name (required)
    }
    
    Returns:
        JSON response with updated project data
    """
    try:
        # Get validated data from decorator
        name = validated_data['name']
        
        # Check if user already has another project with this name
        existing_project = Project.query.filter_by(
            user_id=current_user.id,
            name=name
        ).filter(Project.id != project_id).first()
        
        if existing_project:
            return jsonify({
                'error': True,
                'message': 'A project with this name already exists',
                'code': 'PROJECT_NAME_EXISTS',
                'details': {
                    'name': 'A project with this name already exists'
                }
            }), 400
        
        # Update project
        project.name = name
        
        # Save to database
        db.session.commit()
        
        return jsonify({
            'error': False,
            'message': 'Project updated successfully',
            'data': {
                'project': project.to_dict()
            }
        }), 200
        
    except Exception as e:
        # Rollback transaction on error
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': 'An error occurred updating the project',
            'code': 'PROJECT_UPDATE_ERROR'
        }), 500


@project_bp.route('/<int:project_id>', methods=['DELETE'])
@auth_required
@project_owner_required
@rate_limit(limit=10, window=60, per='user')  # 10 deletions per minute per user
def delete_project(current_user, project, project_id):
    """
    Delete an existing project and all its tasks.
    
    Returns:
        JSON response confirming deletion
    """
    try:
        # Delete project (cascade will handle tasks)
        db.session.delete(project)
        db.session.commit()
        
        return jsonify({
            'error': False,
            'message': 'Project deleted successfully'
        }), 200
        
    except Exception as e:
        # Rollback transaction on error
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': 'An error occurred deleting the project',
            'code': 'PROJECT_DELETION_ERROR'
        }), 500


@project_bp.route('/<int:project_id>', methods=['GET'])
@auth_required
@project_owner_required
@rate_limit(limit=100, window=60, per='user')  # 100 requests per minute per user
def get_project(current_user, project, project_id):
    """
    Get a specific project with its tasks.
    
    Returns:
        JSON response with project data including tasks
    """
    try:
        return jsonify({
            'error': False,
            'message': 'Project retrieved successfully',
            'data': {
                'project': project.to_dict(include_tasks=True)
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': 'An error occurred retrieving the project',
            'code': 'PROJECT_RETRIEVAL_ERROR'
        }), 500