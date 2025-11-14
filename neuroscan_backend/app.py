"""
NeuroScan AI Backend - Flask Application
Main application for brain tumor detection using MRI scans
Integrated with SQLAlchemy database and JWT authentication
"""

import os
import traceback
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_jwt_extended import jwt_required, get_jwt_identity
import config

# Import database and models
from database import db
from models.user import User
from models.patient import Patient
from models.scan import Scan

# Import authentication routes and utils
from auth.routes import auth_bp
from auth.utils import jwt as auth_jwt



# Import utilities
from utils.preprocess import allowed_file, preprocess_image, save_uploaded_file
from utils.predict import predict_brain_tumor

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
def create_app():
    """
    Application factory function
    
    Returns:
        Flask: Configured Flask application
    """
    app = Flask(__name__)
    
    # Load configuration
    app.config['SECRET_KEY'] = config.SECRET_KEY
    app.config['SQLALCHEMY_DATABASE_URI'] = config.SQLALCHEMY_DATABASE_URI
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = config.SQLALCHEMY_TRACK_MODIFICATIONS
    app.config['JWT_SECRET_KEY'] = config.JWT_SECRET_KEY
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = config.JWT_ACCESS_TOKEN_EXPIRES
    app.config['JWT_REFRESH_TOKEN_EXPIRES'] = config.JWT_REFRESH_TOKEN_EXPIRES
    app.config['MAX_CONTENT_LENGTH'] = config.MAX_CONTENT_LENGTH
    
    # Initialize extensions
    db.init_app(app)
    auth_jwt.init_app(app)
    
    # Configure CORS with support for multiple origins including ngrok
    def get_cors_origins():
        """Get list of allowed CORS origins"""
        origins = config.CORS_ORIGINS.copy()
        
        # Add ngrok origin if frontend URL is provided via environment
        frontend_url = os.environ.get('FRONTEND_URL', '')
        if frontend_url and frontend_url not in origins:
            origins.append(frontend_url)
        
        # In development, allow all origins with a warning
        if config.DEBUG:
            # Uncomment the line below to allow all origins in development (not recommended for production)
            # return "*"
            pass
        
        return origins if origins else ["http://localhost:3000", "http://127.0.0.1:3000"]
    
    CORS(app, 
         resources={r"/*": {
             "origins": get_cors_origins(),
             "allow_headers": ["Content-Type", "Authorization"],
             "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
             "supports_credentials": True,
             "max_age": 3600
         }})
    
    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/auth')
    
    # Create database tables
    with app.app_context():
        db.create_all()
    
    return app


# Initialize Flask app
app = create_app()


@app.route('/', methods=['GET'])
def home():
    """
    Home endpoint to check if backend is running
    
    Returns:
        JSON: Status message
    """
    return jsonify({
        "message": "NeuroScan AI Backend Running",
        "status": "active",
        "version": "2.0.0",
        "features": ["SQLAlchemy Database", "JWT Authentication", "MRI Analysis"]
    })


@app.route('/analyze', methods=['POST'])
def analyze_mri():
    """
    Analyze uploaded MRI image for brain tumor detection
    
    Expected form data:
    - file: MRI image file (JPG/PNG)
    - patient_id (optional): Patient identifier
    
    Returns:
        JSON: Prediction result with confidence and scan details
    """
    try:
        # Check if file is in request
        if 'file' not in request.files:
            return jsonify({
                "success": False,
                "error": "No file uploaded",
                "message": "Please upload an MRI image file"
            }), 400
        
        file = request.files['file']
        
        # Check if file is selected
        if file.filename == '':
            return jsonify({
                "success": False,
                "error": "No file selected",
                "message": "Please select a file to upload"
            }), 400
        
        # Validate file extension
        if not allowed_file(file.filename):
            return jsonify({
                "success": False,
                "error": "Invalid file type",
                "message": f"Allowed file types: {', '.join(config.ALLOWED_EXTENSIONS)}"
            }), 400
        
        # Get optional patient ID
        patient_id = request.form.get('patient_id', None)
        
        # Save uploaded file
        filename = file.filename
        file_path = save_uploaded_file(file, filename)
        
        # Preprocess image for model prediction
        preprocessed_image = preprocess_image(file_path)
        
        # Make prediction
        prediction_result = predict_brain_tumor(preprocessed_image)
        
        # Convert string result to ScanResult enum
        from models.scan import ScanResult
        result_str = prediction_result['result']
        if result_str == 'TUMOR_DETECTED' or result_str == 'Tumor Detected':
            result_enum = ScanResult.TUMOR_DETECTED
        else:
            result_enum = ScanResult.NO_TUMOR_DETECTED
        
        # Create scan record in database
        scan_record = Scan(
            scan_id=f"SCAN_{len(Scan.query.all()) + 1:06d}",
            patient_id=patient_id or f"PATIENT_{len(Scan.query.all()) + 1:06d}",
            filename=filename,
            file_path=file_path,
            result=result_enum,
            confidence=prediction_result['confidence'],
            uploaded_by=1  # TODO: Get from JWT token using auth.utils.get_current_user()
        )
        
        db.session.add(scan_record)
        db.session.commit()
        
        # Return successful response
        return jsonify({
            "success": True,
            "data": {
                "result": result_enum.name,
                "confidence": prediction_result['confidence'],
                "scan_id": scan_record.scan_id,
                "patient_id": scan_record.patient_id,
                "filename": filename
            },
            "message": "MRI analysis completed successfully"
        })
        
    except Exception as e:
        # Log error for debugging
        print(f"Error in /analyze endpoint: {str(e)}")
        print(traceback.format_exc())
        
        return jsonify({
            "success": False,
            "error": "Analysis failed",
            "message": f"An error occurred during analysis: {str(e)}"
        }), 500


@app.route('/scans', methods=['GET'])
@jwt_required()
def get_scans():
    """
    Retrieve all stored scan results
    
    Query parameters:
    - patient_id (optional): Filter by specific patient ID
    - limit (optional): Limit number of results
    
    Returns:
        JSON: List of scan records
    """
    try:
        current_user_id = int(get_jwt_identity())
        print(f"📊 GET /scans - User ID: {current_user_id}")
        
        # Get query parameters
        patient_id = request.args.get('patient_id')
        limit = request.args.get('limit', type=int)
        
        # Build query
        query = Scan.query
        
        # Filter by patient ID if provided
        if patient_id:
            query = query.filter(Scan.patient_id == patient_id)
        
        # Apply limit if specified
        if limit and limit > 0:
            query = query.limit(limit)
        
        # Execute query
        scans = query.all()
        
        return jsonify({
            "success": True,
            "scans": [scan.to_dict() for scan in scans],
            "total": len(scans)
        })
        
    except Exception as e:
        print(f"❌ Error in /scans endpoint: {str(e)}")
        
        return jsonify({
            "success": False,
            "error": "Failed to retrieve scans",
            "message": f"An error occurred: {str(e)}"
        }), 500


@app.route('/statistics', methods=['GET'])
def get_statistics():
    """
    Get statistics about stored scans and detection rates
    
    Returns:
        JSON: Scan statistics
    """
    try:
        from models.scan import ScanResult, ScanStatus
        
        total_scans = Scan.query.count()
        tumor_detected = Scan.query.filter_by(result=ScanResult.TUMOR_DETECTED).count()
        no_tumor_detected = Scan.query.filter_by(result=ScanResult.NO_TUMOR_DETECTED).count()
        pending_review = Scan.query.filter_by(status=ScanStatus.PENDING_REVIEW).count()
        reviewed = Scan.query.filter_by(status=ScanStatus.REVIEWED).count()
        
        stats = {
            'total_scans': total_scans,
            'tumor_detected': tumor_detected,
            'no_tumor_detected': no_tumor_detected,
            'detection_rate': (tumor_detected / total_scans * 100) if total_scans > 0 else 0,
            'pending_review': pending_review,
            'reviewed': reviewed,
            'review_rate': (reviewed / total_scans * 100) if total_scans > 0 else 0
        }
        
        return jsonify({
            "success": True,
            "data": stats
        })
        
    except Exception as e:
        print(f"Error in /statistics endpoint: {str(e)}")
        
        return jsonify({
            "error": "Failed to retrieve statistics",
            "message": f"An error occurred: {str(e)}"
        }), 500


@app.route('/scans/<scan_id>', methods=['GET'])
@jwt_required()
def get_scan_by_id(scan_id):
    """
    Get a specific scan by ID
    
    Args:
        scan_id: Unique scan identifier
        
    Returns:
        JSON: Scan details
    """
    try:
        current_user_id = int(get_jwt_identity())
        print(f"📊 GET /scans/{scan_id} - User ID: {current_user_id}")
        
        scan = Scan.find_by_scan_id(scan_id)
        
        if not scan:
            print(f"❌ Scan {scan_id} not found")
            return jsonify({
                "success": False,
                "error": "Scan not found",
                "message": f"Scan with ID {scan_id} not found"
            }), 404
        
        print(f"✅ Scan {scan_id} retrieved successfully")
        return jsonify({
            "success": True,
            "data": scan.to_dict(include_relations=True)
        })
        
    except Exception as e:
        print(f"❌ Error in /scans/{scan_id} endpoint: {str(e)}")
        
        return jsonify({
            "success": False,
            "error": "Failed to retrieve scan",
            "message": f"An error occurred: {str(e)}"
        }), 500


@app.route('/scans/<scan_id>/review', methods=['PATCH'])
@jwt_required()
def review_scan(scan_id):
    """
    Review a scan (doctors only)
    
    Expected JSON:
    {
        "status": "Reviewed",
        "medical_notes": "Review notes..."
    }
    
    Args:
        scan_id: Unique scan identifier
        
    Returns:
        JSON: Updated scan details
    """
    try:
        from auth.utils import get_current_user
        current_user = get_current_user()
        
        if not current_user or current_user.role.value != 'Doctor':
            return jsonify({
                "error": "Access denied",
                "message": "Only doctors can review scans"
            }), 403
        
        scan = Scan.find_by_scan_id(scan_id)
        
        if not scan:
            return jsonify({
                "error": "Scan not found",
                "message": f"Scan with ID {scan_id} not found"
            }), 404
        
        data = request.get_json()
        if not data:
            return jsonify({
                "error": "Invalid request",
                "message": "Review data is required"
            }), 400
        
        # Update scan with review information
        if 'status' in data:
            from models.scan import ScanStatus
            if data['status'] == ScanStatus.REVIEWED.value:
                scan.mark_as_reviewed(
                    reviewer_id=current_user.id,
                    medical_notes=data.get('medical_notes')
                )
            elif data['status'] == ScanStatus.FAILED.value:
                scan.mark_as_failed(data.get('medical_notes', 'Review failed'))
        
        return jsonify({
            "success": True,
            "data": scan.to_dict(include_relations=True),
            "message": "Scan reviewed successfully"
        })
        
    except Exception as e:
        print(f"Error in /scans/{scan_id}/review endpoint: {str(e)}")
        
        return jsonify({
            "error": "Review failed",
            "message": f"An error occurred: {str(e)}"
        }), 500


@app.route('/scans/<scan_id>/assign', methods=['PATCH'])
@jwt_required()
def assign_scan(scan_id):
    """
    Assign a scan to a doctor
    
    Expected JSON:
    {
        "assigned_doctor_id": 123
    }
    
    Args:
        scan_id: Unique scan identifier
        
    Returns:
        JSON: Updated scan details
    """
    try:
        from auth.utils import get_current_user
        current_user = get_current_user()
        
        if not current_user or current_user.role.value != 'Doctor':
            return jsonify({
                "error": "Access denied",
                "message": "Only doctors can assign scans"
            }), 403
        
        scan = Scan.find_by_scan_id(scan_id)
        
        if not scan:
            return jsonify({
                "error": "Scan not found",
                "message": f"Scan with ID {scan_id} not found"
            }), 404
        
        data = request.get_json()
        if not data or 'assigned_doctor_id' not in data:
            return jsonify({
                "error": "Invalid request",
                "message": "Doctor ID is required"
            }), 400
        
        # Verify the assigned doctor exists and is a doctor
        assigned_doctor = User.query.get(data['assigned_doctor_id'])
        if not assigned_doctor or assigned_doctor.role.value != 'Doctor':
            return jsonify({
                "error": "Invalid doctor",
                "message": "Assigned user is not a valid doctor"
            }), 400
        
        scan.assign_to_doctor(data['assigned_doctor_id'])
        
        return jsonify({
            "success": True,
            "data": scan.to_dict(include_relations=True),
            "message": "Scan assigned successfully"
        })
        
    except Exception as e:
        print(f"Error in /scans/{scan_id}/assign endpoint: {str(e)}")
        
        return jsonify({
            "error": "Assignment failed",
            "message": f"An error occurred: {str(e)}"
        }), 500


@app.route('/scans/<scan_id>/download', methods=['GET'])
@jwt_required()
def download_scan_file(scan_id):
    """
    Download the original scan file
    
    Args:
        scan_id: Unique scan identifier
        
    Returns:
        File: Original scan file
    """
    try:
        scan = Scan.find_by_scan_id(scan_id)
        
        if not scan:
            return jsonify({
                "error": "Scan not found",
                "message": f"Scan with ID {scan_id} not found"
            }), 404
        
        # Check if file exists
        if not os.path.exists(scan.file_path):
            return jsonify({
                "error": "File not found",
                "message": "The original scan file is no longer available"
            }), 404
        
        return send_file(
            scan.file_path,
            as_attachment=True,
            download_name=scan.filename,
            mimetype='application/octet-stream'
        )
        
    except Exception as e:
        print(f"Error in /scans/{scan_id}/download endpoint: {str(e)}")
        
        return jsonify({
            "error": "Download failed",
            "message": f"An error occurred: {str(e)}"
        }), 500


@app.route('/scans/<scan_id>/image', methods=['GET'])
@jwt_required()
def get_scan_image(scan_id):
    """
    Get the scan image for viewing
    
    Args:
        scan_id: Unique scan identifier
        
    Returns:
        File: Scan image file
    """
    try:
        scan = Scan.find_by_scan_id(scan_id)
        
        if not scan:
            return jsonify({
                "error": "Scan not found",
                "message": f"Scan with ID {scan_id} not found"
            }), 404
        
        # Check if file exists
        if not os.path.exists(scan.file_path):
            return jsonify({
                "error": "Image not found",
                "message": "The scan image is no longer available"
            }), 404
        
        return send_file(
            scan.file_path,
            mimetype='image/jpeg'
        )
        
    except Exception as e:
        print(f"Error in /scans/{scan_id}/image endpoint: {str(e)}")
        
        return jsonify({
            "error": "Failed to load image",
            "message": f"An error occurred: {str(e)}"
        }), 500


# Error handlers
@app.errorhandler(413)
def too_large(e):
    """
    Handle file size exceeded error
    
    Returns:
        JSON: Error message for file size limit
    """
    return jsonify({
        "error": "File too large",
        "message": f"File size exceeds maximum limit of {config.MAX_CONTENT_LENGTH // (1024*1024)}MB"
    }), 413


@app.errorhandler(404)
def not_found(e):
    """
    Handle 404 errors
    
    Returns:
        JSON: Error message for endpoint not found
    """
    return jsonify({
        "error": "Endpoint not found",
        "message": "The requested endpoint does not exist"
    }), 404


@app.errorhandler(500)
def internal_error(e):
    """
    Handle 500 internal server errors
    
    Returns:
        JSON: Error message for internal server error
    """
    return jsonify({
        "error": "Internal server error",
        "message": "An unexpected error occurred on the server"
    }), 500


if __name__ == '__main__':
    print("Starting NeuroScan AI Backend...")
    print(f"Server will run at http://{config.HOST}:{config.PORT}")
    print(f"Database: {config.SQLALCHEMY_DATABASE_URI}")
    print(f"Upload folder: {config.UPLOAD_FOLDER}")
    print(f"Model path: {config.MODEL_PATH}")
    
    # Run Flask application
    app.run(
        host=config.HOST,
        port=config.PORT,
        debug=config.DEBUG
    )