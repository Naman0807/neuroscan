"""
Image preprocessing utilities for NeuroScan AI
Handles MRI image preprocessing for ML model prediction
"""

import cv2
import numpy as np
from PIL import Image
import os
import config


def allowed_file(filename):
    """
    Check if the uploaded file has an allowed extension
    
    Args:
        filename (str): Name of the uploaded file
        
    Returns:
        bool: True if file extension is allowed, False otherwise
    """
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in config.ALLOWED_EXTENSIONS


def preprocess_image(image_path):
    """
    Preprocess MRI image for ML model prediction
    
    Args:
        image_path (str): Path to the uploaded image file
        
    Returns:
        numpy.ndarray: Preprocessed image ready for model prediction
    """
    try:
        # Load image using OpenCV
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError("Unable to read image file")
        
        # Convert BGR to RGB (OpenCV loads as BGR)
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Resize image to model input size
        img = cv2.resize(img, (config.IMG_SIZE, config.IMG_SIZE))
        
        # Normalize pixel values to 0-1 range
        img = img.astype(np.float32) / 255.0
        
        # Add batch dimension (expand dimensions)
        img = np.expand_dims(img, axis=0)
        
        return img
        
    except Exception as e:
        raise ValueError(f"Error preprocessing image: {str(e)}")


def save_uploaded_file(file, filename):
    """
    Save uploaded file to the uploads folder
    
    Args:
        file: File object from Flask request
        filename (str): Name to save the file as
        
    Returns:
        str: Full path where the file was saved
    """
    file_path = os.path.join(config.UPLOAD_FOLDER, filename)
    file.save(file_path)
    return file_path