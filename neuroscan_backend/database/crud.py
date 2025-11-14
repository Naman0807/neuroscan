"""
CRUD operations for NeuroScan AI database
Handles all database operations for Users, Patients, and Scans
"""

from datetime import datetime
from typing import List, Optional, Dict, Any
from sqlalchemy import and_, or_, func
from models.user import db, User
from models.patient import Patient
from models.scan import Scan


# User CRUD Operations
def create_user(username: str, password: str, role: str = 'Laboratory Technician', 
               email: str = None) -> User:
    """
    Create a new user
    
    Args:
        username (str): Unique username
        password (str): Plain text password
        role (str): User role
        email (str, optional): Email address
        
    Returns:
        User: Created user object
    """
    user = User(username=username, password=password, role=role, email=email)
    db.session.add(user)
    db.session.commit()
    return user


def get_user_by_id(user_id: int) -> Optional[User]:
    """
    Get user by ID
    
    Args:
        user_id (int): User ID
        
    Returns:
        User or None: User object if found
    """
    return User.query.filter_by(id=user_id).first()


def get_user_by_username(username: str) -> Optional[User]:
    """
    Get user by username
    
    Args:
        username (str): Username
        
    Returns:
        User or None: User object if found
    """
    return User.query.filter_by(username=username).first()


def get_all_users(role: str = None) -> List[User]:
    """
    Get all users, optionally filtered by role
    
    Args:
        role (str, optional): Filter by role
        
    Returns:
        List[User]: List of user objects
    """
    query = User.query
    if role:
        query = query.filter_by(role=role)
    return query.all()


def update_user(user_id: int, **kwargs) -> Optional[User]:
    """
    Update user information
    
    Args:
        user_id (int): User ID
        **kwargs: Fields to update
        
    Returns:
        User or None: Updated user object
    """
    user = get_user_by_id(user_id)
    if user:
        for key, value in kwargs.items():
            if hasattr(user, key) and key != 'id':
                setattr(user, key, value)
        user.updated_at = datetime.utcnow()
        db.session.commit()
    return user


def delete_user(user_id: int) -> bool:
    """
    Delete a user
    
    Args:
        user_id (int): User ID
        
    Returns:
        bool: True if deleted, False if not found
    """
    user = get_user_by_id(user_id)
    if user:
        db.session.delete(user)
        db.session.commit()
        return True
    return False


def authenticate_user(username: str, password: str) -> Optional[User]:
    """
    Authenticate user credentials
    
    Args:
        username (str): Username
        password (str): Plain text password
        
    Returns:
        User or None: User object if credentials valid
    """
    user = get_user_by_username(username)
    if user and user.check_password(password):
        return user
    return None


# Patient CRUD Operations
def create_patient(patient_id: str, name: str, **kwargs) -> Patient:
    """
    Create a new patient
    
    Args:
        patient_id (str): Unique patient identifier
        name (str): Patient name
        **kwargs: Additional patient fields
        
    Returns:
        Patient: Created patient object
    """
    patient = Patient(patient_id=patient_id, name=name, **kwargs)
    db.session.add(patient)
    db.session.commit()
    return patient


def get_patient_by_id(patient_id: int) -> Optional[Patient]:
    """
    Get patient by database ID
    
    Args:
        patient_id (int): Database ID
        
    Returns:
        Patient or None: Patient object if found
    """
    return Patient.query.filter_by(id=patient_id).first()


def get_patient_by_patient_id(patient_id: str) -> Optional[Patient]:
    """
    Get patient by patient identifier
    
    Args:
        patient_id (str): Patient identifier
        
    Returns:
        Patient or None: Patient object if found
    """
    return Patient.query.filter_by(patient_id=patient_id).first()


def get_all_patients() -> List[Patient]:
    """
    Get all patients
    
    Returns:
        List[Patient]: List of patient objects
    """
    return Patient.query.all()


def update_patient(patient_id: int, **kwargs) -> Optional[Patient]:
    """
    Update patient information
    
    Args:
        patient_id (int): Patient database ID
        **kwargs: Fields to update
        
    Returns:
        Patient or None: Updated patient object
    """
    patient = get_patient_by_id(patient_id)
    if patient:
        for key, value in kwargs.items():
            if hasattr(patient, key) and key != 'id':
                setattr(patient, key, value)
        patient.updated_at = datetime.utcnow()
        db.session.commit()
    return patient


def delete_patient(patient_id: int) -> bool:
    """
    Delete a patient
    
    Args:
        patient_id (int): Patient database ID
        
    Returns:
        bool: True if deleted, False if not found
    """
    patient = get_patient_by_id(patient_id)
    if patient:
        db.session.delete(patient)
        db.session.commit()
        return True
    return False


# Scan CRUD Operations
def create_scan(scan_id: str, patient_id: str, filename: str, file_path: str,
               result: str, confidence: float, uploaded_by: int,
               assigned_doctor_id: int = None) -> Scan:
    """
    Create a new scan record
    
    Args:
        scan_id (str): Unique scan identifier
        patient_id (str): Patient identifier
        filename (str): Original filename
        file_path (str): Path to stored file
        result (str): Analysis result
        confidence (float): Confidence score
        uploaded_by (int): ID of uploading user
        assigned_doctor_id (int, optional): ID of assigned doctor
        
    Returns:
        Scan: Created scan object
    """
    scan = Scan(
        scan_id=scan_id,
        patient_id=patient_id,
        filename=filename,
        file_path=file_path,
        result=result,
        confidence=confidence,
        uploaded_by=uploaded_by,
        assigned_doctor_id=assigned_doctor_id
    )
    db.session.add(scan)
    db.session.commit()
    return scan


def get_scan_by_id(scan_id: int) -> Optional[Scan]:
    """
    Get scan by database ID
    
    Args:
        scan_id (int): Database ID
        
    Returns:
        Scan or None: Scan object if found
    """
    return Scan.query.filter_by(id=scan_id).first()


def get_scan_by_scan_id(scan_id: str) -> Optional[Scan]:
    """
    Get scan by scan identifier
    
    Args:
        scan_id (str): Scan identifier
        
    Returns:
        Scan or None: Scan object if found
    """
    return Scan.query.filter_by(scan_id=scan_id).first()


def get_all_scans(limit: int = None, offset: int = None) -> List[Scan]:
    """
    Get all scans with optional pagination
    
    Args:
        limit (int, optional): Maximum number of records
        offset (int, optional): Number of records to skip
        
    Returns:
        List[Scan]: List of scan objects
    """
    query = Scan.query.order_by(Scan.created_at.desc())
    if offset:
        query = query.offset(offset)
    if limit:
        query = query.limit(limit)
    return query.all()


def get_scans_by_patient(patient_id: str) -> List[Scan]:
    """
    Get all scans for a specific patient
    
    Args:
        patient_id (str): Patient identifier
        
    Returns:
        List[Scan]: List of scan objects
    """
    return Scan.query.filter_by(patient_id=patient_id).order_by(Scan.created_at.desc()).all()


def get_scans_by_doctor(doctor_id: int, status: str = None) -> List[Scan]:
    """
    Get all scans assigned to a specific doctor
    
    Args:
        doctor_id (int): Doctor's user ID
        status (str, optional): Filter by status ('Pending Review' or 'Reviewed')
        
    Returns:
        List[Scan]: List of scan objects
    """
    query = Scan.query.filter_by(assigned_doctor_id=doctor_id)
    if status:
        query = query.filter_by(status=status)
    return query.order_by(Scan.created_at.desc()).all()


def update_scan(scan_id: int, **kwargs) -> Optional[Scan]:
    """
    Update scan information
    
    Args:
        scan_id (int): Scan database ID
        **kwargs: Fields to update
        
    Returns:
        Scan or None: Updated scan object
    """
    scan = get_scan_by_id(scan_id)
    if scan:
        for key, value in kwargs.items():
            if hasattr(scan, key) and key != 'id':
                setattr(scan, key, value)
        scan.updated_at = datetime.utcnow()
        db.session.commit()
    return scan


def delete_scan(scan_id: int) -> bool:
    """
    Delete a scan
    
    Args:
        scan_id (int): Scan database ID
        
    Returns:
        bool: True if deleted, False if not found
    """
    scan = get_scan_by_id(scan_id)
    if scan:
        db.session.delete(scan)
        db.session.commit()
        return True
    return False


def get_scan_statistics() -> Dict[str, Any]:
    """
    Get statistics about scans
    
    Returns:
        Dict[str, Any]: Scan statistics
    """
    total_scans = Scan.query.count()
    
    tumor_detected = Scan.query.filter_by(result='Tumor Detected').count()
    no_tumor_detected = Scan.query.filter_by(result='No Tumor Detected').count()
    
    reviewed_scans = Scan.query.filter_by(status='Reviewed').count()
    pending_review = Scan.query.filter_by(status='Pending Review').count()
    
    detection_rate = (tumor_detected / total_scans * 100) if total_scans > 0 else 0
    
    avg_confidence = db.session.query(func.avg(Scan.confidence)).scalar() or 0
    
    return {
        'total_scans': total_scans,
        'tumor_detected': tumor_detected,
        'no_tumor_detected': no_tumor_detected,
        'detection_rate': round(detection_rate, 2),
        'reviewed_scans': reviewed_scans,
        'pending_review': pending_review,
        'avg_confidence': round(avg_confidence, 3)
    }