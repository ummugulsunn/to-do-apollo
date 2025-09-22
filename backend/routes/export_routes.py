"""Export and import routes for project data."""

import json
import csv
from io import StringIO
from flask import Blueprint, request, jsonify, make_response
from extensions import db
from models.project import Project
from models.task import Task
from middleware.auth_middleware import auth_required
from middleware.validation import validate_json_request, InputValidator
from middleware.security_middleware import rate_limit
from datetime import datetime

# Create export blueprint
export_bp = Blueprint('export', __name__, url_prefix='/api/export')

@export_bp.route('/projects/<format>', methods=['GET'])
@auth_required
@rate_limit(limit=10, window=60, per='user')  # 10 exports per minute
def export_projects(current_user, format):
    """
    Export user's projects and tasks in specified format.
    
    Supported formats: json, csv
    """
    try:
        if format not in ['json', 'csv']:
            return jsonify({
                'error': True,
                'message': 'Unsupported format. Use json or csv',
                'code': 'INVALID_FORMAT'
            }), 400

        # Get all user's projects with tasks
        projects = Project.query.filter_by(user_id=current_user.id).all()
        
        if format == 'json':
            return export_json(projects, current_user)
        elif format == 'csv':
            return export_csv(projects, current_user)
            
    except Exception as e:
        return jsonify({
            'error': True,
            'message': 'Export failed',
            'code': 'EXPORT_ERROR'
        }), 500

def export_json(projects, user):
    """Export projects as JSON format."""
    export_data = {
        'export_info': {
            'user': user.username,
            'export_date': datetime.utcnow().isoformat(),
            'format': 'json',
            'version': '1.0'
        },
        'projects': []
    }
    
    for project in projects:
        project_data = {
            'name': project.name,
            'created_at': project.created_at.isoformat(),
            'updated_at': project.updated_at.isoformat(),
            'tasks': []
        }
        
        for task in project.tasks:
            task_data = {
                'description': task.description,
                'is_completed': task.is_completed,
                'created_at': task.created_at.isoformat(),
                'updated_at': task.updated_at.isoformat()
            }
            project_data['tasks'].append(task_data)
        
        export_data['projects'].append(project_data)
    
    response = make_response(jsonify(export_data))
    response.headers['Content-Type'] = 'application/json'
    response.headers['Content-Disposition'] = f'attachment; filename=projects_export_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
    
    return response

def export_csv(projects, user):
    """Export projects as CSV format."""
    output = StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow([
        'Project Name', 'Task Description', 'Task Status', 
        'Project Created', 'Project Updated', 'Task Created', 'Task Updated'
    ])
    
    # Write data
    for project in projects:
        if not project.tasks:
            # Project without tasks
            writer.writerow([
                project.name, '', '', 
                project.created_at.isoformat(),
                project.updated_at.isoformat(),
                '', ''
            ])
        else:
            for task in project.tasks:
                writer.writerow([
                    project.name,
                    task.description,
                    'Completed' if task.is_completed else 'Pending',
                    project.created_at.isoformat(),
                    project.updated_at.isoformat(),
                    task.created_at.isoformat(),
                    task.updated_at.isoformat()
                ])
    
    response = make_response(output.getvalue())
    response.headers['Content-Type'] = 'text/csv'
    response.headers['Content-Disposition'] = f'attachment; filename=projects_export_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
    
    return response

@export_bp.route('/import', methods=['POST'])
@auth_required
@rate_limit(limit=5, window=60, per='user')  # 5 imports per minute
def import_projects(current_user):
    """
    Import projects from JSON format.
    """
    try:
        # Check if file is provided
        if 'file' not in request.files:
            return jsonify({
                'error': True,
                'message': 'No file provided',
                'code': 'NO_FILE'
            }), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({
                'error': True,
                'message': 'No file selected',
                'code': 'NO_FILE'
            }), 400
        
        # Read file content
        try:
            content = file.read().decode('utf-8')
            import_data = json.loads(content)
        except json.JSONDecodeError:
            return jsonify({
                'error': True,
                'message': 'Invalid JSON format',
                'code': 'INVALID_JSON'
            }), 400
        except UnicodeDecodeError:
            return jsonify({
                'error': True,
                'message': 'File encoding not supported',
                'code': 'ENCODING_ERROR'
            }), 400
        
        # Validate import data structure
        if 'projects' not in import_data:
            return jsonify({
                'error': True,
                'message': 'Invalid import format: missing projects',
                'code': 'INVALID_FORMAT'
            }), 400
        
        imported_projects = 0
        imported_tasks = 0
        errors = []
        
        # Import projects
        for project_data in import_data['projects']:
            try:
                # Validate project data
                if 'name' not in project_data:
                    errors.append('Project missing name field')
                    continue
                
                # Create project with unique name
                original_name = project_data['name']
                project_name = original_name
                counter = 1
                
                while Project.query.filter_by(user_id=current_user.id, name=project_name).first():
                    project_name = f"{original_name} (Imported {counter})"
                    counter += 1
                
                project = Project(name=project_name, user_id=current_user.id)
                db.session.add(project)
                db.session.flush()  # Get project ID
                
                # Import tasks
                if 'tasks' in project_data:
                    for task_data in project_data['tasks']:
                        try:
                            if 'description' not in task_data:
                                continue
                            
                            task = Task(
                                description=task_data['description'],
                                is_completed=task_data.get('is_completed', False),
                                project_id=project.id
                            )
                            db.session.add(task)
                            imported_tasks += 1
                        except Exception as e:
                            errors.append(f'Error importing task: {str(e)}')
                
                imported_projects += 1
                
            except Exception as e:
                errors.append(f'Error importing project {project_data.get("name", "unknown")}: {str(e)}')
        
        db.session.commit()
        
        return jsonify({
            'error': False,
            'message': 'Import completed',
            'data': {
                'imported_projects': imported_projects,
                'imported_tasks': imported_tasks,
                'errors': errors
            }
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': 'Import failed',
            'code': 'IMPORT_ERROR'
        }), 500
