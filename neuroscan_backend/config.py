"""
Configuration file for NeuroScan AI Backend
Contains all constants and configuration settings
"""

import os
from datetime import timedelta

# Flask Configuration
DEBUG = True
HOST = '127.0.0.1'
PORT = 5000
SECRET_KEY = os.environ.get('SECRET_KEY', 'neuroscan-secret-key-change-in-production')

# Database Configuration
SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'sqlite:///neuroscan.db')
SQLALCHEMY_TRACK_MODIFICATIONS = False

# JWT Configuration
JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'jwt-secret-key-change-in-production')
JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)

# File Upload Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png'}
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB

# ML Model Configuration
MODEL_PATH = 'models/brain_tumo_model.keras'  # Prefer .keras format for better compatibility
IMG_SIZE = 224
PREDICTION_THRESHOLD = 0.5

# Kaggle Model Configuration
KAGGLE_MODEL_HANDLE = "alanjafari/brain-tumor-ai/pyTorch/brain-tumor"
KAGGLE_MODEL_CACHE_DIR = 'models/kaggle_cache'
USE_KAGGLE_MODEL = True

# Data Storage Configuration (Legacy - will be removed after migration)
DATA_FILE = 'data/scans.json'

# CORS Configuration
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://localhost:3000",
    "https://127.0.0.1:3000",
    "*",  # Add frontend URL from environment variable
]
# Remove empty strings from list
CORS_ORIGINS = [origin for origin in CORS_ORIGINS if origin]

# Ensure directories exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs('models', exist_ok=True)
os.makedirs(KAGGLE_MODEL_CACHE_DIR, exist_ok=True)


