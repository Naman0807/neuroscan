"""
User model for NeuroScan AI
Enhanced with validation, enums, and better security
"""

from typing import Optional, List, Dict, Any
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy import Column, String, Boolean, Enum
from sqlalchemy.orm import relationship, validates
import re
from enum import Enum as PyEnum

from database.base import BaseModel, db


class UserRole(PyEnum):
    """User roles enumeration"""
    LAB_TECHNICIAN = "Laboratory Technician"
    DOCTOR = "Doctor"


class User(BaseModel):
    """
    Enhanced User model with validation and security
    """
    __tablename__ = 'users'

    username = Column(String(80), unique=True, nullable=False, index=True)
    email = Column(String(120), unique=True, nullable=True, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.LAB_TECHNICIAN)
    is_active = Column(Boolean, default=True, nullable=False)

    # Relationships
    uploaded_scans = relationship("Scan", foreign_keys="Scan.uploaded_by", back_populates="uploader")
    assigned_scans = relationship("Scan", foreign_keys="Scan.assigned_doctor_id", back_populates="assigned_doctor")
    reviewed_scans = relationship("Scan", foreign_keys="Scan.reviewed_by", back_populates="reviewer")

    def __init__(self, username: str, password: str, role: UserRole = UserRole.LAB_TECHNICIAN, 
                 email: Optional[str] = None):
        """
        Initialize a new user with validation
        
        Args:
            username: Unique username
            password: Plain text password (will be hashed)
            role: User role from UserRole enum
            email: User email address
            
        Raises:
            ValueError: If validation fails
        """
        self.username = username
        self.email = email
        self.role = role
        self.set_password(password)

    @validates('username')
    def validate_username(self, key: str, username: str) -> str:
        """Validate username format"""
        if not username or len(username) < 3:
            raise ValueError("Username must be at least 3 characters long")
        if len(username) > 80:
            raise ValueError("Username must be less than 80 characters")
        if not re.match(r'^[a-zA-Z0-9_]+$', username):
            raise ValueError("Username can only contain letters, numbers, and underscores")
        return username.lower()

    @validates('email')
    def validate_email(self, key: str, email: Optional[str]) -> Optional[str]:
        """Validate email format"""
        if email:
            email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
            if not re.match(email_pattern, email):
                raise ValueError("Invalid email format")
            return email.lower()
        return email

    def set_password(self, password: str):
        """
        Hash and set the user's password with validation
        
        Args:
            password: Plain text password
            
        Raises:
            ValueError: If password doesn't meet requirements
        """
        if not password or len(password) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if len(password) > 128:
            raise ValueError("Password must be less than 128 characters")
        
        # Check for password complexity
        has_upper = any(c.isupper() for c in password)
        has_lower = any(c.islower() for c in password)
        has_digit = any(c.isdigit() for c in password)
        
        if not (has_upper and has_lower and has_digit):
            raise ValueError("Password must contain at least one uppercase letter, one lowercase letter, and one digit")
        
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        """
        Check if provided password matches the stored hash
        
        Args:
            password: Plain text password to check
            
        Returns:
            True if password matches, False otherwise
        """
        return check_password_hash(self.password_hash, password)

    def update_password(self, current_password: str, new_password: str):
        """
        Update user password with current password verification
        
        Args:
            current_password: Current password for verification
            new_password: New password to set
            
        Raises:
            ValueError: If current password is wrong or new password is invalid
        """
        if not self.check_password(current_password):
            raise ValueError("Current password is incorrect")
        
        self.set_password(new_password)
        self.save()

    def to_dict(self, include_sensitive: bool = False) -> Dict[str, Any]:
        """
        Convert user object to dictionary with option to include sensitive data
        
        Args:
            include_sensitive: Whether to include password hash
            
        Returns:
            Dictionary representation of user
        """
        data = super().to_dict(exclude_fields=['password_hash'] if not include_sensitive else [])
        if include_sensitive:
            data['password_hash'] = self.password_hash
        else:
            data['role'] = self.role.value if self.role else None
        return data

    def has_role(self, role: UserRole) -> bool:
        """
        Check if user has specific role
        
        Args:
            role: Role to check
            
        Returns:
            True if user has the role, False otherwise
        """
        return self.role == role

    def is_doctor(self) -> bool:
        """Check if user is a doctor"""
        return self.has_role(UserRole.DOCTOR)

    def is_lab_technician(self) -> bool:
        """Check if user is a lab technician"""
        return self.has_role(UserRole.LAB_TECHNICIAN)

    def can_review_scans(self) -> bool:
        """Check if user can review scans (doctors only)"""
        return self.is_doctor()

    def can_upload_scans(self) -> bool:
        """Check if user can upload scans (both roles)"""
        return self.is_active

    def get_accessible_scans(self):
        """
        Get scans that this user can access
        
        Returns:
            Query object for accessible scans
        """
        from models.scan import Scan
        
        if self.is_doctor():
            # Doctors can see all scans
            return Scan.query
        else:
            # Lab technicians can only see their own uploads
            return Scan.query.filter_by(uploaded_by=self.id)

    @classmethod
    def get_valid_roles(cls) -> List[str]:
        """Get list of valid role strings"""
        return [role.value for role in UserRole]

    @classmethod
    def is_valid_role(cls, role: str) -> bool:
        """Check if a role string is valid"""
        return role in cls.get_valid_roles()

    @classmethod
    def find_by_username(cls, username: str) -> Optional['User']:
        """Find user by username (case insensitive)"""
        return cls.query.filter(cls.username == username.lower()).first()

    @classmethod
    def find_by_email(cls, email: str) -> Optional['User']:
        """Find user by email (case insensitive)"""
        return cls.query.filter(cls.email == email.lower()).first()

    def __repr__(self) -> str:
        """String representation of the user"""
        return f'<User {self.username} ({self.role.value if self.role else "Unknown"})>'