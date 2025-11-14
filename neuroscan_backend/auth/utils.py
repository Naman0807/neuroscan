"""
Authentication utilities for NeuroScan AI
Handles JWT token generation and validation
"""

from functools import wraps
from flask import jsonify, current_app
from flask_jwt_extended import (
    JWTManager, create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity, get_jwt
)
from models.user import User


# Initialize JWT Manager
jwt = JWTManager()


def generate_tokens(user):
    """
    Generate access and refresh tokens for a user
    
    Args:
        user (User): User object
        
    Returns:
        dict: Access and refresh tokens
    """
    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={
            'username': user.username,
            'role': user.role.value
        }
    )
    refresh_token = create_refresh_token(identity=str(user.id))
    
    return {
        'access_token': access_token,
        'refresh_token': refresh_token,
        'user': user.to_dict()
    }


def token_required(f):
    """
    Decorator to require JWT token for endpoint access
    
    Args:
        f: Function to decorate
        
    Returns:
        Decorated function
    """
    @wraps(f)
    @jwt_required()
    def decorated_function(*args, **kwargs):
        current_user_id = get_jwt_identity()
        current_user = User.query.get(int(current_user_id))
        
        if not current_user or not current_user.is_active:
            return jsonify({
                'error': 'Invalid token',
                'message': 'User not found or inactive'
            }), 401
        
        # Add current user to request context
        from flask import g
        g.current_user = current_user
        
        return f(*args, **kwargs)
    
    return decorated_function


def role_required(*required_roles):
    """
    Decorator to require specific user roles
    
    Args:
        *required_roles: Allowed roles
        
    Returns:
        Decorator function
    """
    def decorator(f):
        @wraps(f)
        @token_required
        def decorated_function(*args, **kwargs):
            from flask import g
            current_user = g.current_user
            
            if current_user.role.value not in required_roles:
                return jsonify({
                    'error': 'Access denied',
                    'message': f'Access denied. Required roles: {", ".join(required_roles)}'
                }), 403
            
            return f(*args, **kwargs)
        
        return decorated_function
    return decorator


def get_current_user():
    """
    Get current authenticated user from request context
    
    Returns:
        User or None: Current user object
    """
    try:
        from flask import g
        return getattr(g, 'current_user', None)
    except:
        return None


@jwt.token_in_blocklist_loader
def check_if_token_revoked(jwt_header, jwt_payload):
    """
    Check if token is revoked (placeholder for future implementation)
    
    Args:
        jwt_header: JWT header
        jwt_payload: JWT payload
        
    Returns:
        bool: True if token is revoked
    """
    # TODO: Implement token revocation/blacklisting
    return False


@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    """
    Handle expired token
    
    Args:
        jwt_header: JWT header
        jwt_payload: JWT payload
        
    Returns:
        tuple: JSON response and status code
    """
    return jsonify({
        'error': 'Token expired',
        'message': 'The token has expired. Please log in again.'
    }), 401


@jwt.invalid_token_loader
def invalid_token_callback(error):
    """
    Handle invalid token
    
    Args:
        error: Error message
        
    Returns:
        tuple: JSON response and status code
    """
    print(f"❌ Invalid token error: {str(error)}")
    return jsonify({
        'error': 'Invalid token',
        'message': f'The token is invalid: {str(error)}'
    }), 401


@jwt.unauthorized_loader
def missing_token_callback(error):
    """
    Handle missing token
    
    Args:
        error: Error message
        
    Returns:
        tuple: JSON response and status code
    """
    print(f"❌ Missing token error: {str(error)}")
    return jsonify({
        'error': 'Authorization required',
        'message': f'A token is required to access this resource: {str(error)}'
    }), 401