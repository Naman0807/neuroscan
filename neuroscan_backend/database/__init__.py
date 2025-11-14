"""
Database extension and operations package for NeuroScan AI
Shared SQLAlchemy instance and CRUD operations for all models
"""

from .base import db, BaseModel, TimestampMixin, get_or_create, commit_or_rollback
from .crud import *

__all__ = [
    'db',
    'BaseModel', 'TimestampMixin', 'get_or_create', 'commit_or_rollback',
    'create_user', 'get_user_by_id', 'get_user_by_username', 'get_all_users',
    'update_user', 'delete_user', 'authenticate_user',
    'create_patient', 'get_patient_by_id', 'get_patient_by_patient_id', 
    'get_all_patients', 'update_patient', 'delete_patient',
    'create_scan', 'get_scan_by_id', 'get_scan_by_scan_id', 'get_all_scans',
    'get_scans_by_patient', 'get_scans_by_doctor', 'update_scan', 
    'delete_scan', 'get_scan_statistics'
]