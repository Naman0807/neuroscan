"""
Database initialization script for NeuroScan AI
Creates database tables and initial data
"""

from app import create_app
from database import db
from models.user import User
from models.patient import Patient


def init_database():
    """
    Initialize the database with tables and sample data
    """
    app = create_app()
    
    with app.app_context():
        # Create all tables
        print("Creating database tables...")
        db.create_all()
        print("✓ Database tables created successfully")
        
        # Check if admin user exists
        admin_user = User.query.filter_by(username='admin').first()
        if not admin_user:
            # Create admin user
            admin_user = User(
                username='admin',
                password='admin123',
                role='Doctor',
                email='admin@neuroscan.ai'
            )
            db.session.add(admin_user)
            
            # Create lab technician user
            lab_user = User(
                username='lab_tech',
                password='lab123',
                role='Laboratory Technician',
                email='lab@neuroscan.ai'
            )
            db.session.add(lab_user)
            
            db.session.commit()
            print("✓ Default users created:")
            print("  - Admin: admin / admin123 (Doctor)")
            print("  - Lab Tech: lab_tech / lab123 (Laboratory Technician)")
        else:
            print("✓ Default users already exist")
        
        # Display database info
        print(f"\nDatabase initialized: {config.SQLALCHEMY_DATABASE_URI}")
        print(f"Users: {User.query.count()}")
        print(f"Patients: {Patient.query.count()}")


if __name__ == '__main__':
    import config
    init_database()