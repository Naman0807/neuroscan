"""
Data storage utilities for NeuroScan AI
Handles JSON-based storage of scan results and patient data
"""

import json
import os
import uuid
from datetime import datetime
import config


def load_scans():
    """
    Load all scan records from JSON file
    
    Returns:
        list: List of scan records
    """
    try:
        if os.path.exists(config.DATA_FILE):
            with open(config.DATA_FILE, 'r') as f:
                return json.load(f)
        else:
            return []
    except Exception as e:
        print(f"Error loading scans: {str(e)}")
        return []


def save_scans(scans):
    """
    Save scan records to JSON file
    
    Args:
        scans (list): List of scan records to save
    """
    try:
        with open(config.DATA_FILE, 'w') as f:
            json.dump(scans, f, indent=2)
    except Exception as e:
        print(f"Error saving scans: {str(e)}")


def add_scan_record(filename, result, confidence, patient_id=None):
    """
    Add a new scan record to the storage
    
    Args:
        filename (str): Name of the uploaded image file
        result (str): Prediction result ("Tumor Detected" or "No Tumor Detected")
        confidence (float): Confidence score of the prediction
        patient_id (str, optional): Patient ID for the scan
        
    Returns:
        dict: The created scan record
    """
    # Generate unique scan ID
    scan_id = str(uuid.uuid4())[:8]
    
    # Generate patient ID if not provided
    if patient_id is None:
        patient_id = f"P{scan_id.upper()}"
    
    # Create scan record
    scan_record = {
        "scan_id": scan_id,
        "patient_id": patient_id,
        "filename": filename,
        "result": result,
        "confidence": confidence,
        "reviewed": False,
        "timestamp": datetime.now().isoformat()
    }
    
    # Load existing scans
    scans = load_scans()
    
    # Add new scan
    scans.append(scan_record)
    
    # Save updated scans
    save_scans(scans)
    
    return scan_record


def get_scan_by_id(scan_id):
    """
    Retrieve a specific scan record by ID
    
    Args:
        scan_id (str): ID of the scan to retrieve
        
    Returns:
        dict or None: Scan record if found, None otherwise
    """
    scans = load_scans()
    for scan in scans:
        if scan.get('scan_id') == scan_id:
            return scan
    return None


def get_scans_by_patient(patient_id):
    """
    Retrieve all scan records for a specific patient
    
    Args:
        patient_id (str): Patient ID to search for
        
    Returns:
        list: List of scan records for the patient
    """
    scans = load_scans()
    patient_scans = [scan for scan in scans if scan.get('patient_id') == patient_id]
    return patient_scans


def update_scan_review_status(scan_id, reviewed=True):
    """
    Update the review status of a scan
    
    Args:
        scan_id (str): ID of the scan to update
        reviewed (bool): New review status
        
    Returns:
        bool: True if update successful, False otherwise
    """
    scans = load_scans()
    for scan in scans:
        if scan.get('scan_id') == scan_id:
            scan['reviewed'] = reviewed
            save_scans(scans)
            return True
    return False


def get_scan_statistics():
    """
    Get statistics about stored scans
    
    Returns:
        dict: Statistics including total scans, tumor detection rate, etc.
    """
    scans = load_scans()
    
    if not scans:
        return {
            "total_scans": 0,
            "tumor_detected": 0,
            "no_tumor_detected": 0,
            "detection_rate": 0.0,
            "reviewed_scans": 0,
            "pending_review": 0
        }
    
    total_scans = len(scans)
    tumor_detected = len([s for s in scans if s.get('result') == 'Tumor Detected'])
    no_tumor_detected = total_scans - tumor_detected
    reviewed_scans = len([s for s in scans if s.get('reviewed')])
    pending_review = total_scans - reviewed_scans
    
    detection_rate = (tumor_detected / total_scans) * 100 if total_scans > 0 else 0
    
    return {
        "total_scans": total_scans,
        "tumor_detected": tumor_detected,
        "no_tumor_detected": no_tumor_detected,
        "detection_rate": round(detection_rate, 2),
        "reviewed_scans": reviewed_scans,
        "pending_review": pending_review
    }