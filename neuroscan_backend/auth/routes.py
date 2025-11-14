"""
Authentication routes for NeuroScan AI
Handles user registration, login, and token management
Enhanced with new User model validation and features
"""

from flask import Blueprint, request, jsonify
from models.user import User, UserRole
from database import db
from auth.utils import generate_tokens
import config

# Create authentication blueprint
auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Register a new user
    
    Expected JSON:
    {
        "username": "string",
        "password": "string",
        "role": "Laboratory Technician" | "Doctor",
        "email": "string (optional)"
    }
    
    Returns:
        JSON: Registration result with tokens
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or not all(key in data for key in ['username', 'password', 'role']):
            return jsonify({
                'error': 'Missing required fields',
                'message': 'Username, password, and role are required'
            }), 400
        
        username = data['username'].strip()
        password = data['password']
        role = data['role']
        email = data.get('email', '').strip() or None
        
        # Check if username already exists using new User model method
        if User.find_by_username(username):
            return jsonify({
                'error': 'Username exists',
                'message': 'Username is already taken'
            }), 409
        
        # Check if email already exists (if provided)
        if email and User.find_by_email(email):
            return jsonify({
                'error': 'Email exists',
                'message': 'Email is already registered'
            }), 409
        
        # Validate role using new enum
        try:
            user_role = UserRole(role)
        except ValueError:
            return jsonify({
                'error': 'Invalid role',
                'message': f'Role must be one of: {", ".join([r.value for r in UserRole])}'
            }), 400
        
        # Create new user using enhanced User model
        try:
            user = User(
                username=username,
                password=password,  # Will be hashed by User model
                role=user_role,
                email=email
            )
            user.save()
        except ValueError as e:
            return jsonify({
                'error': 'Validation failed',
                'message': str(e)
            }), 400
        
        # Generate tokens
        tokens = generate_tokens(user)
        
        return jsonify({
            'success': True,
            'message': 'User registered successfully',
            **tokens
        }), 201
        
    except Exception as e:
        return jsonify({
            'error': 'Registration failed',
            'message': f'An error occurred during registration: {str(e)}'
        }), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Authenticate user and return tokens
    
    Expected JSON:
    {
        "username": "string",
        "password": "string"
    }
    
    Returns:
        JSON: Authentication result with tokens
    """
    try:
        data = request.get_json()
        
        # Validate input
        if not data or not all(key in data for key in ['username', 'password']):
            return jsonify({
                'error': 'Missing credentials',
                'message': 'Username and password are required'
            }), 400
        
        username = data['username'].strip()
        password = data['password']
        
        if not username or not password:
            return jsonify({
                'error': 'Invalid input',
                'message': 'Username and password cannot be empty'
            }), 400
        
        # Authenticate user using new User model method
        user = User.find_by_username(username)
        
        if not user or not user.check_password(password):
            return jsonify({
                'error': 'Authentication failed',
                'message': 'Invalid username or password'
            }), 401
            return jsonify({
                'error': 'Authentication failed',
                'message': 'Invalid username or password'
            }), 401
        
        if not user.is_active:
            return jsonify({
                'error': 'Account inactive',
                'message': 'Your account has been deactivated'
            }), 401
        
        # Generate tokens
        tokens = generate_tokens(user)
        
        return jsonify({
            'success': True,
            'message': 'Login successful',
            **tokens
        })
        
    except Exception as e:
        return jsonify({
            'error': 'Login failed',
            'message': f'An error occurred during login: {str(e)}'
        }), 500


@auth_bp.route('/me', methods=['GET'])
def get_current_user():
    """
    Get current user information (requires valid token)
    
    Returns:
        JSON: Current user data
    """
    try:
        from auth.utils import get_current_user
        current_user = get_current_user()
        
        if not current_user:
            return jsonify({
                'error': 'Not authenticated',
                'message': 'No valid token provided'
            }), 401
        
        return jsonify({
            'success': True,
            'user': current_user.to_dict()
        })
        
    except Exception as e:
        return jsonify({
            'error': 'Failed to get user info',
            'message': f'An error occurred: {str(e)}'
        }), 500


@auth_bp.route('/refresh', methods=['POST'])
def refresh_token():
    """
    Refresh access token using refresh token
    
    Expected JSON:
    {
        "refresh_token": "string"
    }
    
    Returns:
        JSON: New access token
    """
    try:
        from flask_jwt_extended import create_access_token, get_jwt_identity
        
        data = request.get_json()
        if not data or 'refresh_token' not in data:
            return jsonify({
                'error': 'Missing refresh token',
                'message': 'Refresh token is required'
            }), 400
        
        # For now, we'll implement a simple refresh
        # In production, you should validate the refresh token
        current_user_id = int(get_jwt_identity())
        current_user = User.query.get(current_user_id)
        
        if not current_user or not current_user.is_active:
            return jsonify({
                'error': 'Invalid refresh token',
                'message': 'User not found or inactive'
            }), 401
        
        # Generate new access token
        access_token = create_access_token(
            identity=str(current_user.id),
            additional_claims={
                'username': current_user.username,
                'role': current_user.role.value
            }
        )
        
        return jsonify({
            'success': True,
            'access_token': access_token
        })
        
    except Exception as e:
        return jsonify({
            'error': 'Token refresh failed',
            'message': f'An error occurred: {str(e)}'
        }), 500


@auth_bp.route('/logout', methods=['POST'])
def logout():
    """
    Logout user (placeholder for token blacklisting)
    
    Returns:
        JSON: Logout confirmation
    """
    try:
        # TODO: Implement token blacklisting
        return jsonify({
            'success': True,
            'message': 'Logout successful'
        })
        
    except Exception as e:
        return jsonify({
            'error': 'Logout failed',
            'message': f'An error occurred: {str(e)}'
        }), 500