"""
Scan model for NeuroScan AI
Enhanced with validation, enums, and better workflow management
"""

from typing import Optional, List, Dict, Any
from sqlalchemy import Column, String, Integer, Float, Text, ForeignKey, Boolean, Enum, DateTime
from sqlalchemy.orm import relationship, validates
from datetime import datetime
from enum import Enum as PyEnum

from database.base import BaseModel, db


class ScanStatus(PyEnum):
    """Scan status enumeration"""
    PENDING_REVIEW = "Pending Review"
    REVIEWED = "Reviewed"
    PROCESSING = "Processing"
    FAILED = "Failed"


class ScanResult(PyEnum):
    """Scan result enumeration"""
    TUMOR_DETECTED = "Tumor Detected"
    NO_TUMOR_DETECTED = "No Tumor Detected"


class Scan(BaseModel):
    """
    Enhanced Scan model with validation and workflow
    """
    __tablename__ = 'scans'

    scan_id = Column(String(50), unique=True, nullable=False, index=True)
    patient_id = Column(String(50), ForeignKey('patients.patient_id'), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    
    # Analysis results
    result = Column(Enum(ScanResult), nullable=False)
    confidence = Column(Float, nullable=False)
    
    # Review information
    status = Column(Enum(ScanStatus), default=ScanStatus.PENDING_REVIEW, nullable=False)
    assigned_doctor_id = Column(Integer, ForeignKey('users.id'), nullable=True)
    medical_notes = Column(Text)
    reviewed_by = Column(Integer, ForeignKey('users.id'), nullable=True)
    reviewed_at = Column(DateTime)
    
    # Metadata
    uploaded_by = Column(Integer, ForeignKey('users.id'), nullable=False)
    processing_time = Column(Float)  # Processing time in seconds
    file_size = Column(Integer)  # File size in bytes

    # Relationships
    patient = relationship("Patient", back_populates="scans")
    assigned_doctor = relationship("User", foreign_keys=[assigned_doctor_id], back_populates="assigned_scans")
    reviewer = relationship("User", foreign_keys=[reviewed_by], back_populates="reviewed_scans")
    uploader = relationship("User", foreign_keys=[uploaded_by], back_populates="uploaded_scans")

    def __init__(self, scan_id: str, patient_id: str, filename: str, file_path: str, 
                 result: ScanResult, confidence: float, uploaded_by: int, 
                 assigned_doctor_id: Optional[int] = None, processing_time: Optional[float] = None,
                 file_size: Optional[int] = None):
        """
        Initialize a new scan record with validation
        
        Args:
            scan_id: Unique scan identifier
            patient_id: Patient identifier
            filename: Original filename
            file_path: Path to stored file
            result: Analysis result
            confidence: Confidence score (0.0-1.0)
            uploaded_by: ID of user who uploaded scan
            assigned_doctor_id: ID of assigned doctor
            processing_time: Time taken for processing in seconds
            file_size: File size in bytes
            
        Raises:
            ValueError: If validation fails
        """
        self.scan_id = scan_id
        self.patient_id = patient_id
        self.filename = filename
        self.file_path = file_path
        self.result = result
        self.confidence = confidence
        self.uploaded_by = uploaded_by
        self.assigned_doctor_id = assigned_doctor_id
        self.processing_time = processing_time
        self.file_size = file_size
        self.status = ScanStatus.PENDING_REVIEW

    @validates('scan_id')
    def validate_scan_id(self, key: str, scan_id: str) -> str:
        """Validate scan ID format"""
        if not scan_id or len(scan_id) < 3:
            raise ValueError("Scan ID must be at least 3 characters long")
        if len(scan_id) > 50:
            raise ValueError("Scan ID must be less than 50 characters")
        return scan_id

    @validates('patient_id')
    def validate_patient_id(self, key: str, patient_id: str) -> str:
        """Validate patient ID"""
        if not patient_id or len(patient_id) < 3:
            raise ValueError("Patient ID must be at least 3 characters long")
        return patient_id

    @validates('filename')
    def validate_filename(self, key: str, filename: str) -> str:
        """Validate filename"""
        if not filename:
            raise ValueError("Filename is required")
        if len(filename) > 255:
            raise ValueError("Filename must be less than 255 characters")
        return filename

    @validates('confidence')
    def validate_confidence(self, key: str, confidence: float) -> float:
        """Validate confidence score"""
        if not isinstance(confidence, (int, float)):
            raise ValueError("Confidence must be a number")
        if confidence < 0.0 or confidence > 1.0:
            raise ValueError("Confidence must be between 0.0 and 1.0")
        return float(confidence)

    @validates('file_size')
    def validate_file_size(self, key: str, file_size: Optional[int]) -> Optional[int]:
        """Validate file size"""
        if file_size is not None:
            if file_size < 0:
                raise ValueError("File size cannot be negative")
            if file_size > 100 * 1024 * 1024:  # 100MB limit
                raise ValueError("File size cannot exceed 100MB")
        return file_size

    @validates('processing_time')
    def validate_processing_time(self, key: str, processing_time: Optional[float]) -> Optional[float]:
        """Validate processing time"""
        if processing_time is not None:
            if processing_time < 0:
                raise ValueError("Processing time cannot be negative")
            if processing_time > 3600:  # 1 hour limit
                raise ValueError("Processing time cannot exceed 1 hour")
        return processing_time

    def mark_as_reviewed(self, reviewer_id: int, medical_notes: Optional[str] = None):
        """
        Mark scan as reviewed by a doctor
        
        Args:
            reviewer_id: ID of reviewing doctor
            medical_notes: Medical notes from the review
        """
        self.status = ScanStatus.REVIEWED
        self.reviewed_by = reviewer_id
        self.reviewed_at = datetime.utcnow()
        if medical_notes:
            self.medical_notes = medical_notes
        self.save()

    def assign_to_doctor(self, doctor_id: int):
        """
        Assign scan to a doctor for review
        
        Args:
            doctor_id: ID of the doctor to assign
        """
        self.assigned_doctor_id = doctor_id
        self.save()

    def mark_as_processing(self):
        """Mark scan as currently processing"""
        self.status = ScanStatus.PROCESSING
        self.save()

    def mark_as_failed(self, error_message: Optional[str] = None):
        """
        Mark scan as failed
        
        Args:
            error_message: Error message describing the failure
        """
        self.status = ScanStatus.FAILED
        if error_message:
            self.medical_notes = f"Processing failed: {error_message}"
        self.save()

    def is_reviewed(self) -> bool:
        """Check if scan has been reviewed"""
        return self.status == ScanStatus.REVIEWED

    def is_pending_review(self) -> bool:
        """Check if scan is pending review"""
        return self.status == ScanStatus.PENDING_REVIEW

    def is_processing(self) -> bool:
        """Check if scan is currently processing"""
        return self.status == ScanStatus.PROCESSING

    def is_failed(self) -> bool:
        """Check if scan processing failed"""
        return self.status == ScanStatus.FAILED

    def get_confidence_percentage(self) -> str:
        """
        Get confidence as percentage string
        
        Returns:
            Confidence as percentage (e.g., "95%")
        """
        return f"{self.confidence * 100:.1f}%"

    def get_file_size_mb(self) -> float:
        """
        Get file size in megabytes
        
        Returns:
            File size in MB
        """
        if self.file_size:
            return self.file_size / (1024 * 1024)
        return 0.0

    def get_status_color(self) -> str:
        """
        Get status color for UI display
        
        Returns:
            Color code based on status
        """
        color_map = {
            ScanStatus.PENDING_REVIEW: "yellow",
            ScanStatus.REVIEWED: "green",
            ScanStatus.PROCESSING: "blue",
            ScanStatus.FAILED: "red"
        }
        return color_map.get(self.status, "gray")

    def get_result_color(self) -> str:
        """
        Get result color for UI display
        
        Returns:
            Color code based on result
        """
        color_map = {
            ScanResult.TUMOR_DETECTED: "red",
            ScanResult.NO_TUMOR_DETECTED: "green"
        }
        return color_map.get(self.result, "gray")

    def can_be_reviewed_by(self, user_id: int) -> bool:
        """
        Check if user can review this scan
        
        Args:
            user_id: ID of user to check
            
        Returns:
            True if user can review, False otherwise
        """
        return (self.is_pending_review() and 
                self.assigned_doctor_id == user_id)

    def to_dict(self, include_relations: bool = False) -> Dict[str, Any]:
        """
        Convert scan object to dictionary
        
        Args:
            include_relations: Whether to include related objects
            
        Returns:
            Dictionary representation of scan
        """
        data = super().to_dict()
        data['result'] = self.result.value if self.result else None
        data['status'] = self.status.value if self.status else None
        data['confidence_percentage'] = self.get_confidence_percentage()
        data['file_size_mb'] = self.get_file_size_mb()
        data['status_color'] = self.get_status_color()
        data['result_color'] = self.get_result_color()
        
        if include_relations:
            data.update({
                'patient': self.patient.to_dict() if self.patient else None,
                'assigned_doctor': self.assigned_doctor.to_dict() if self.assigned_doctor else None,
                'reviewer': self.reviewer.to_dict() if self.reviewer else None,
                'uploader': self.uploader.to_dict() if self.uploader else None
            })
        
        return data

    @classmethod
    def get_valid_statuses(cls) -> List[str]:
        """Get list of valid status strings"""
        return [status.value for status in ScanStatus]

    @classmethod
    def get_valid_results(cls) -> List[str]:
        """Get list of valid result strings"""
        return [result.value for result in ScanResult]

    @classmethod
    def is_valid_status(cls, status: str) -> bool:
        """Check if a status string is valid"""
        return status in cls.get_valid_statuses()

    @classmethod
    def is_valid_result(cls, result: str) -> bool:
        """Check if a result string is valid"""
        return result in cls.get_valid_results()

    @classmethod
    def find_by_scan_id(cls, scan_id: str) -> Optional['Scan']:
        """Find scan by scan ID"""
        return cls.query.filter(cls.scan_id == scan_id).first()

    @classmethod
    def get_by_status(cls, status: ScanStatus) -> List['Scan']:
        """Get scans by status"""
        return cls.query.filter(cls.status == status).all()

    @classmethod
    def get_by_patient(cls, patient_id: str) -> List['Scan']:
        """Get scans by patient ID"""
        return cls.query.filter(cls.patient_id == patient_id).all()

    @classmethod
    def get_by_doctor(cls, doctor_id: int) -> List['Scan']:
        """Get scans assigned to doctor"""
        return cls.query.filter(cls.assigned_doctor_id == doctor_id).all()

    @classmethod
    def get_pending_reviews(cls) -> List['Scan']:
        """Get all scans pending review"""
        return cls.get_by_status(ScanStatus.PENDING_REVIEW)

    def __repr__(self) -> str:
        """String representation of scan"""
        return f'<Scan {self.scan_id} - {self.result.value if self.result else "Unknown"}>'