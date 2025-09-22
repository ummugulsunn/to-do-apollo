from datetime import datetime
from extensions import db


class Project(db.Model):
    """Project model for organizing tasks."""
    
    __tablename__ = 'projects'
    __table_args__ = {'extend_existing': True}
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    tasks = db.relationship('Task', backref='project', lazy=True, cascade='all, delete-orphan')
    
    def __init__(self, name, user_id):
        """Initialize project with name and owner."""
        self.name = name
        self.user_id = user_id
    
    @property
    def task_count(self):
        """Get total number of tasks in this project."""
        return len(self.tasks)
    
    @property
    def completed_task_count(self):
        """Get number of completed tasks in this project."""
        return len([task for task in self.tasks if task.is_completed])
    
    @property
    def completion_percentage(self):
        """Calculate completion percentage of tasks."""
        if self.task_count == 0:
            return 0
        return round((self.completed_task_count / self.task_count) * 100, 1)
    
    def to_dict(self, include_tasks=False):
        """Convert project to dictionary for JSON serialization."""
        result = {
            'id': self.id,
            'name': self.name,
            'user_id': self.user_id,
            'task_count': self.task_count,
            'completed_task_count': self.completed_task_count,
            'completion_percentage': self.completion_percentage,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
        
        if include_tasks:
            result['tasks'] = [task.to_dict() for task in self.tasks]
        
        return result
    
    def __repr__(self):
        return f'<Project {self.name}>'