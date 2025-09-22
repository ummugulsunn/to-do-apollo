from datetime import datetime
from extensions import db


class Task(db.Model):
    """Task model for individual work items within projects."""
    
    __tablename__ = 'tasks'
    __table_args__ = {'extend_existing': True}
    
    id = db.Column(db.Integer, primary_key=True)
    description = db.Column(db.Text, nullable=False)
    is_completed = db.Column(db.Boolean, default=False, nullable=False, index=True)
    priority = db.Column(db.String(10), default='medium', nullable=False, index=True)  # high, medium, low
    due_date = db.Column(db.DateTime, nullable=True, index=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projects.id'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def __init__(self, description, project_id, priority='medium', due_date=None):
        """Initialize task with description and project association."""
        self.description = description
        self.project_id = project_id
        self.is_completed = False
        self.priority = priority
        self.due_date = due_date
    
    def toggle_status(self):
        """Toggle the completion status of the task."""
        self.is_completed = not self.is_completed
        self.updated_at = datetime.utcnow()
    
    def mark_completed(self):
        """Mark the task as completed."""
        self.is_completed = True
        self.updated_at = datetime.utcnow()
    
    def mark_pending(self):
        """Mark the task as pending."""
        self.is_completed = False
        self.updated_at = datetime.utcnow()
    
    def to_dict(self):
        """Convert task to dictionary for JSON serialization."""
        return {
            'id': self.id,
            'description': self.description,
            'is_completed': self.is_completed,
            'priority': self.priority,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'project_id': self.project_id,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
    
    def __repr__(self):
        status = "✓" if self.is_completed else "○"
        return f'<Task {status} {self.description[:30]}...>'