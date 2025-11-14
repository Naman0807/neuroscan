"""
Patient model for NeuroScan AI
Enhanced with validation and better data management
"""

from typing import Optional, List, Dict, Any
from sqlalchemy import Column, String, Integer, Text, Enum
from sqlalchemy.orm import relationship, validates
import re
from datetime import date
from enum import Enum as PyEnum

from database.base import BaseModel, db


class Gender(PyEnum):
    """Gender enumeration"""
    MALE = "Male"
    FEMALE = "Female"
    OTHER = "Other"


class Patient(BaseModel):
    """
    Enhanced Patient model with validation
    """
    __tablename__ = 'patients'

    patient_id = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    age = Column(Integer)
    gender = Column(Enum(Gender))
    phone = Column(String(20))
    email = Column(String(120))
    address = Column(Text)
    medical_history = Column(Text)

    # Relationships
    scans = relationship("Scan", back_populates="patient", cascade="all, delete-orphan")

    def __init__(self, patient_id: str, name: str, age: Optional[int] = None, 
                 gender: Optional[Gender] = None, phone: Optional[str] = None,
                 email: Optional[str] = None, address: Optional[str] = None,
                 medical_history: Optional[str] = None):
        """
        Initialize a new patient with validation
        
        Args:
            patient_id: Unique patient identifier
            name: Patient full name
            age: Patient age
            gender: Patient gender
            phone: Phone number
            email: Email address
            address: Physical address
            medical_history: Medical history notes
            
        Raises:
            ValueError: If validation fails
        """
        self.patient_id = patient_id
        self.name = name
        self.age = age
        self.gender = gender
        self.phone = phone
        self.email = email
        self.address = address
        self.medical_history = medical_history

    @validates('patient_id')
    def validate_patient_id(self, key: str, patient_id: str) -> str:
        """Validate patient ID format"""
        if not patient_id or len(patient_id) < 3:
            raise ValueError("Patient ID must be at least 3 characters long")
        if len(patient_id) > 50:
            raise ValueError("Patient ID must be less than 50 characters")
        if not re.match(r'^[A-Z0-9_-]+$', patient_id):
            raise ValueError("Patient ID can only contain uppercase letters, numbers, underscores, and hyphens")
        return patient_id

    @validates('name')
    def validate_name(self, key: str, name: str) -> str:
        """Validate patient name"""
        if not name or len(name.strip()) < 2:
            raise ValueError("Name must be at least 2 characters long")
        if len(name) > 100:
            raise ValueError("Name must be less than 100 characters")
        return name.strip().title()

    @validates('age')
    def validate_age(self, key: str, age: Optional[int]) -> Optional[int]:
        """Validate patient age"""
        if age is not None:
            if age < 0 or age > 150:
                raise ValueError("Age must be between 0 and 150")
        return age

    @validates('phone')
    def validate_phone(self, key: str, phone: Optional[str]) -> Optional[str]:
        """Validate phone number format"""
        if phone:
            # Remove all non-digit characters for validation
            digits_only = re.sub(r'\D', '', phone)
            if len(digits_only) < 10 or len(digits_only) > 15:
                raise ValueError("Phone number must contain 10-15 digits")
            # Format phone number to standard format
            return digits_only
        return phone

    @validates('email')
    def validate_email(self, key: str, email: Optional[str]) -> Optional[str]:
        """Validate email format"""
        if email:
            email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
            if not re.match(email_pattern, email):
                raise ValueError("Invalid email format")
            return email.lower()
        return email

    def get_age_group(self) -> str:
        """
        Get age group category
        
        Returns:
            Age group string
        """
        if self.age is None:
            return "Unknown"
        elif self.age < 18:
            return "Pediatric"
        elif self.age < 65:
            return "Adult"
        else:
            return "Geriatric"

    def get_full_info(self) -> str:
        """
        Get formatted patient information
        
        Returns:
            Formatted string with patient details
        """
        info = f"{self.name} ({self.patient_id})"
        if self.age:
            info += f", {self.age} years"
        if self.gender:
            info += f", {self.gender.value}"
        return info

    def update_contact_info(self, phone: Optional[str] = None, 
                          email: Optional[str] = None, 
                          address: Optional[str] = None):
        """
        Update patient contact information
        
        Args:
            phone: New phone number
            email: New email address
            address: New address
        """
        if phone is not None:
            self.phone = phone
        if email is not None:
            self.email = email
        if address is not None:
            self.address = address
        self.save()

    def add_medical_note(self, note: str):
        """
        Add a note to medical history
        
        Args:
            note: Medical note to add
        """
        if note:
            timestamp = self.updated_at.strftime("%Y-%m-%d %H:%M")
            new_note = f"[{timestamp}] {note}"
            
            if self.medical_history:
                self.medical_history += f"\n{new_note}"
            else:
                self.medical_history = new_note
            
            self.save()

    def get_scan_count(self) -> int:
        """
        Get total number of scans for this patient
        
        Returns:
            Number of scans
        """
        return len(self.scans) if self.scans else 0

    def get_latest_scan(self):
        """
        Get the most recent scan for this patient
        
        Returns:
            Latest scan object or None
        """
        if not self.scans:
            return None
        return max(self.scans, key=lambda scan: scan.created_at)

    def to_dict(self, include_scans: bool = False) -> Dict[str, Any]:
        """
        Convert patient object to dictionary
        
        Args:
            include_scans: Whether to include scan data
            
        Returns:
            Dictionary representation of patient
        """
        data = super().to_dict()
        data['gender'] = self.gender.value if self.gender else None
        data['age_group'] = self.get_age_group()
        data['scan_count'] = self.get_scan_count()
        
        if include_scans and self.scans:
            data['scans'] = [scan.to_dict() for scan in self.scans]
        
        return data

    @classmethod
    def get_valid_genders(cls) -> List[str]:
        """Get list of valid gender strings"""
        return [gender.value for gender in Gender]

    @classmethod
    def is_valid_gender(cls, gender: str) -> bool:
        """Check if a gender string is valid"""
        return gender in cls.get_valid_genders()

    @classmethod
    def find_by_patient_id(cls, patient_id: str) -> Optional['Patient']:
        """Find patient by patient ID"""
        return cls.query.filter(cls.patient_id == patient_id).first()

    @classmethod
    def search_by_name(cls, name: str) -> List['Patient']:
        """Search patients by name (case insensitive)"""
        return cls.query.filter(cls.name.ilike(f'%{name}%')).all()

    @classmethod
    def get_by_age_range(cls, min_age: int, max_age: int) -> List['Patient']:
        """Get patients within age range"""
        return cls.query.filter(cls.age >= min_age, cls.age <= max_age).all()

    def __repr__(self) -> str:
        """String representation of patient"""
        return f'<Patient {self.name} ({self.patient_id})>'