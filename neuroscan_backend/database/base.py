"""
Base model and database utilities for NeuroScan AI
Provides common functionality and mixins for all models
"""

from datetime import datetime
from typing import Any, Dict, Optional
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import Column, Integer, DateTime
from sqlalchemy.ext.declarative import declared_attr


# Shared SQLAlchemy instance
db = SQLAlchemy()


class TimestampMixin:
    """
    Mixin class to add timestamp fields to models
    """
    
    @declared_attr
    def created_at(cls):
        return Column(DateTime, default=datetime.utcnow, nullable=False)
    
    @declared_attr
    def updated_at(cls):
        return Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class BaseModel(db.Model, TimestampMixin):
    """
    Base model class with common functionality
    """
    
    __abstract__ = True
    
    id = Column(Integer, primary_key=True)
    
    def to_dict(self, exclude_fields: Optional[list] = None) -> Dict[str, Any]:
        """
        Convert model instance to dictionary
        
        Args:
            exclude_fields: List of field names to exclude from output
            
        Returns:
            Dictionary representation of the model
        """
        exclude_fields = exclude_fields or []
        result = {}
        
        for column in self.__table__.columns:
            if column.name not in exclude_fields:
                value = getattr(self, column.name)
                if isinstance(value, datetime):
                    value = value.isoformat()
                result[column.name] = value
                
        return result
    
    def update_from_dict(self, data: Dict[str, Any], exclude_fields: Optional[list] = None):
        """
        Update model instance from dictionary
        
        Args:
            data: Dictionary with field values
            exclude_fields: List of field names to exclude from update
        """
        exclude_fields = exclude_fields or ['id', 'created_at']
        
        for key, value in data.items():
            if key not in exclude_fields and hasattr(self, key):
                setattr(self, key, value)
    
    @classmethod
    def create(cls, **kwargs):
        """
        Create and save new instance
        
        Args:
            **kwargs: Field values for new instance
            
        Returns:
            New model instance
        """
        instance = cls(**kwargs)
        db.session.add(instance)
        db.session.commit()
        return instance
    
    def save(self):
        """Save current instance to database"""
        db.session.add(self)
        db.session.commit()
    
    def delete(self):
        """Delete current instance from database"""
        db.session.delete(self)
        db.session.commit()
    
    def __repr__(self):
        """String representation of the model"""
        return f'<{self.__class__.__name__} {self.id}>'


def get_or_create(model, defaults=None, **kwargs):
    """
    Get existing instance or create new one
    
    Args:
        model: Model class
        defaults: Default values for new instance
        **kwargs: Query parameters
        
    Returns:
        Tuple of (instance, created_boolean)
    """
    instance = model.query.filter_by(**kwargs).first()
    if instance:
        return instance, False
    
    params = dict((k, v) for k, v in kwargs.items())
    params.update(defaults or {})
    instance = model(**params)
    db.session.add(instance)
    db.session.commit()
    return instance, True


def commit_or_rollback(error_message: str = "Database operation failed"):
    """
    Commit transaction or rollback on error
    
    Args:
        error_message: Error message to raise on failure
        
    Raises:
        Exception: With provided error message
    """
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        raise Exception(f"{error_message}: {str(e)}")