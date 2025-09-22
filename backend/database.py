"""Database initialization and seeding utilities."""

from app import app
from extensions import db
from models import User, Project, Task


def init_database():
    """Initialize the database by creating all tables."""
    with app.app_context():
        # Create all tables
        db.create_all()
        print("Database tables created successfully.")


def seed_test_users():
    """Seed the database with test users for development and demonstration."""
    with app.app_context():
        # Check if users already exist to avoid duplicates
        if User.query.first():
            print("Test users already exist. Skipping seeding.")
            return
        
        # Create test users as specified in requirements
        test_users = [
            {
                'username': 'admin',
                'email': 'admin@todoapp.com',
                'password': 'admin'
            },
            {
                'username': 'user1',
                'email': 'user1@todoapp.com',
                'password': 'password'
            },
            {
                'username': 'user2',
                'email': 'user2@todoapp.com',
                'password': 'password'
            }
        ]
        
        created_users = []
        for user_data in test_users:
            user = User(
                username=user_data['username'],
                email=user_data['email'],
                password=user_data['password']
            )
            db.session.add(user)
            created_users.append(user)
        
        try:
            db.session.commit()
            print(f"Successfully created {len(created_users)} test users:")
            for user in created_users:
                print(f"  - {user.username} ({user.email})")
        except Exception as e:
            db.session.rollback()
            print(f"Error creating test users: {e}")
            raise


def seed_sample_data():
    """Seed the database with sample projects and tasks for demonstration."""
    with app.app_context():
        # Get test users
        admin_user = User.query.filter_by(username='admin').first()
        user1 = User.query.filter_by(username='user1').first()
        
        if not admin_user or not user1:
            print("Test users not found. Please run seed_test_users() first.")
            return
        
        # Check if sample data already exists
        if Project.query.first():
            print("Sample data already exists. Skipping seeding.")
            return
        
        # Create sample projects
        admin_project = Project(name="Admin Dashboard Tasks", user_id=admin_user.id)
        user1_project1 = Project(name="Personal Website", user_id=user1.id)
        user1_project2 = Project(name="Learning Python", user_id=user1.id)
        
        db.session.add_all([admin_project, user1_project1, user1_project2])
        db.session.commit()
        
        # Create sample tasks
        sample_tasks = [
            # Admin tasks
            Task("Review user feedback", admin_project.id),
            Task("Update system documentation", admin_project.id),
            Task("Monitor server performance", admin_project.id),
            
            # User1 website tasks
            Task("Design homepage layout", user1_project1.id),
            Task("Implement contact form", user1_project1.id),
            Task("Add portfolio section", user1_project1.id),
            Task("Deploy to production", user1_project1.id),
            
            # User1 learning tasks
            Task("Complete Flask tutorial", user1_project2.id),
            Task("Build a REST API", user1_project2.id),
            Task("Learn SQLAlchemy", user1_project2.id),
        ]
        
        # Mark some tasks as completed for demonstration
        sample_tasks[0].mark_completed()  # Admin: Review user feedback
        sample_tasks[3].mark_completed()  # User1: Design homepage layout
        sample_tasks[4].mark_completed()  # User1: Implement contact form
        sample_tasks[7].mark_completed()  # User1: Complete Flask tutorial
        
        db.session.add_all(sample_tasks)
        
        try:
            db.session.commit()
            print(f"Successfully created sample data:")
            print(f"  - {len([admin_project, user1_project1, user1_project2])} projects")
            print(f"  - {len(sample_tasks)} tasks")
        except Exception as e:
            db.session.rollback()
            print(f"Error creating sample data: {e}")
            raise


def reset_database():
    """Drop all tables and recreate them. WARNING: This will delete all data!"""
    with app.app_context():
        db.drop_all()
        print("All tables dropped.")
        init_database()
        print("Database reset complete.")


def setup_database():
    """Complete database setup: initialize tables and seed test data."""
    print("Setting up database...")
    init_database()
    seed_test_users()
    seed_sample_data()
    print("Database setup complete!")


if __name__ == '__main__':
    setup_database()