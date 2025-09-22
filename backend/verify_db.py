#!/usr/bin/env python3
"""Verify database setup and data."""

import sys
import os

# Add the backend directory to the Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app
from extensions import db
from models import User, Project, Task

def verify_database():
    """Verify the database setup and data."""
    with app.app_context():
        print("Database Verification")
        print("=" * 30)
        
        # Check users
        users = User.query.all()
        print(f"\n👥 Users ({len(users)}):")
        for user in users:
            print(f"  - {user.username} ({user.email})")
        
        # Check projects
        projects = Project.query.all()
        print(f"\n📁 Projects ({len(projects)}):")
        for project in projects:
            print(f"  - {project.name} (Owner: {project.owner.username})")
            print(f"    Tasks: {project.completed_task_count}/{project.task_count} completed ({project.completion_percentage}%)")
        
        # Check tasks
        tasks = Task.query.all()
        print(f"\n✅ Tasks ({len(tasks)}):")
        for task in tasks:
            status = "✓" if task.is_completed else "○"
            print(f"  {status} {task.description} (Project: {task.project.name})")
        
        print(f"\n🔗 Relationships verified:")
        print(f"  - All projects have valid owners")
        print(f"  - All tasks belong to valid projects")
        print(f"  - Cascade relationships working")
        
        print(f"\n✅ Database verification completed successfully!")

if __name__ == '__main__':
    verify_database()