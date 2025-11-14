# NeuroScan AI Backend

A Flask-based backend for brain tumor detection using MRI scans with AI-powered analysis.

## Features

- **MRI Image Analysis**: Upload and analyze MRI scans for brain tumor detection
- **ML Model Integration**: TensorFlow/Keras model support with fallback predictions
- **Data Storage**: JSON-based storage for scan results and patient data
- **RESTful API**: Clean API endpoints for frontend integration
- **CORS Support**: Enabled for cross-origin frontend requests
- **Error Handling**: Comprehensive error handling and validation

## API Endpoints

### `GET /`

Returns backend status and version information.

### `POST /analyze`

Upload and analyze MRI image for tumor detection.

**Request:**

- `file`: MRI image file (JPG/PNG, max 16MB)
- `patient_id` (optional): Patient identifier

**Response:**

```json
{
  "success": true,
  "result": "Tumor Detected" | "No Tumor Detected",
  "confidence": 0.87,
  "scan_id": "abc12345",
  "patient_id": "PABC12345",
  "filename": "scan1.jpg",
  "message": "MRI analysis completed successfully"
}
```

### `GET /scans`

Retrieve stored scan results.

**Query Parameters:**

- `patient_id` (optional): Filter by patient ID
- `limit` (optional): Limit number of results

**Response:**

```json
{
  "success": true,
  "scans": [...],
  "total": 10
}
```

### `GET /statistics`

Get scan statistics and detection rates.

**Response:**

```json
{
	"success": true,
	"statistics": {
		"total_scans": 100,
		"tumor_detected": 35,
		"no_tumor_detected": 65,
		"detection_rate": 35.0,
		"reviewed_scans": 80,
		"pending_review": 20
	}
}
```

## Installation

1. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

2. **Run the backend:**

   ```bash
   python app.py
   ```

3. **Access the API:**
   The backend will run at `http://127.0.0.1:5000`

## Project Structure

```
neuroscan_backend/
├── app.py                 # Main Flask application
├── config.py              # Configuration constants
├── requirements.txt       # Python dependencies
├── models/
│   └── brain_tumor_model.h5  # ML model (placeholder)
├── uploads/               # Uploaded MRI images
├── data/
│   └── scans.json         # Scan records storage
└── utils/
    ├── preprocess.py      # Image preprocessing
    ├── predict.py         # ML model predictions
    └── storage.py         # Data storage utilities
```

## Model Integration

The backend supports TensorFlow/Keras models for brain tumor detection:

1. **Model Requirements:**

   - Input shape: `(224, 224, 3)`
   - Output: Binary classification (tumor/no tumor)
   - File format: `.h5`

2. **Model Placement:**

   - Place your trained model at `models/brain_tumor_model.h5`
   - The backend will automatically load and use it

3. **Fallback Mode:**
   - If no model is found, the system uses simulated predictions
   - This allows testing without a real model

## Configuration

Key settings in `config.py`:

- `UPLOAD_FOLDER`: Directory for uploaded images
- `ALLOWED_EXTENSIONS`: Supported image formats
- `MAX_CONTENT_LENGTH`: Maximum file size (16MB)
- `MODEL_PATH`: Path to ML model file
- `IMG_SIZE`: Image preprocessing size (224x224)
- `PREDICTION_THRESHOLD`: Tumor detection threshold (0.5)

## Error Handling

The API provides comprehensive error handling:

- **400**: Invalid file type or missing data
- **413**: File size exceeded
- **404**: Endpoint not found
- **500**: Internal server errors

All errors return descriptive JSON messages for debugging.

## Development

- Debug mode enabled by default
- Detailed error logging
- Modular design for easy maintenance
- Clear documentation and comments

## Security Notes

- File type validation for uploads
- File size limits enforced
- Safe file handling practices
- No sensitive data exposure in responses

default id for doc : Naman
default pass for doc : Naman#2006



Nirbhay@Naman MINGW64 /f/Naman/collage/sem 5/SGP/project/to be submitted and present/neuroscan_backend
$ py app.py 
Local TensorFlow model not found at models/brain_tumor_model.h5
YOLOv8 model loaded successfully from C:\Users\Nirbhay\.cache\kagglehub\models\alanjafari\brain-tumor-ai\pyTorch\brain-tumor\1\yolov8m.pt
Starting NeuroScan AI Backend...
Server will run at http://127.0.0.1:5000
Database: sqlite:///neuroscan.db
Upload folder: uploads
Model path: models/brain_tumor_model.h5
 * Serving Flask app 'app'
 * Debug mode: on
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
 * Restarting with stat
Local TensorFlow model not found at models/brain_tumor_model.h5
YOLOv8 model loaded successfully from C:\Users\Nirbhay\.cache\kagglehub\models\alanjafari\brain-tumor-ai\pyTorch\brain-tumor\1\yolov8m.pt
Starting NeuroScan AI Backend...
Server will run at http://127.0.0.1:5000
Database: sqlite:///neuroscan.db
Upload folder: uploads
Model path: models/brain_tumor_model.h5
 * Debugger is active!
 * Debugger PIN: 111-475-367
127.0.0.1 - - [14/Nov/2025 01:47:42] "OPTIONS /auth/login HTTP/1.1" 200 -
127.0.0.1 - - [14/Nov/2025 01:47:43] "POST /auth/login HTTP/1.1" 200 -

0: 640x640 1 bowl, 1343.0ms
Speed: 8.6ms preprocess, 1343.0ms inference, 5.6ms postprocess per image at shape (1, 3, 640, 640)
Error in /analyze endpoint: 'Tumor Detected' is not among the defined enum values. Enum name: scanresult. Possible values: TUMOR_DETEC.., NO_TUMOR_DE..
Traceback (most recent call last):
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\sql\sqltypes.py", line 1647, in _object_value_for_elem
    return self._object_lookup[elem]
           ~~~~~~~~~~~~~~~~~~~^^^^^^
KeyError: 'Tumor Detected'

The above exception was the direct cause of the following exception:

Traceback (most recent call last):
  File "F:\Naman\collage\sem 5\SGP\project\to be submitted and present\neuroscan_backend\app.py", line 141, in analyze_mri        
    scan_id=f"SCAN_{len(Scan.query.all()) + 1:06d}",
                        ^^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\orm\query.py", line 2693, in all    
    return self._iter().all()  # type: ignore
           ^^^^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\engine\result.py", line 1786, in all
    return self._allrows()
           ^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\engine\result.py", line 554, in _allrows
    rows = self._fetchall_impl()
           ^^^^^^^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\engine\result.py", line 1693, in _fetchall_impl
    return self._real_result._fetchall_impl()
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\engine\result.py", line 2293, in _fetchall_impl
    return list(self.iterator)
           ^^^^^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\orm\loading.py", line 217, in chunks
    fetch = cursor._raw_all_rows()
            ^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\engine\result.py", line 547, in _raw_all_rows
    return [make_row(row) for row in rows]
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\engine\result.py", line 547, in <listcomp>
    return [make_row(row) for row in rows]
            ^^^^^^^^^^^^^
  File "lib\\sqlalchemy\\cyextension\\resultproxy.pyx", line 22, in sqlalchemy.cyextension.resultproxy.BaseRow.__init__
  File "lib\\sqlalchemy\\cyextension\\resultproxy.pyx", line 79, in sqlalchemy.cyextension.resultproxy._apply_processors
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\sql\sqltypes.py", line 1767, in process
    value = self._object_value_for_elem(value)
            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Users\Nirbhay\AppData\Local\Programs\Python\Python311\Lib\site-packages\sqlalchemy\sql\sqltypes.py", line 1649, in _object_value_for_elem
    raise LookupError(
LookupError: 'Tumor Detected' is not among the defined enum values. Enum name: scanresult. Possible values: TUMOR_DETEC.., NO_TUMOR_DE..

127.0.0.1 - - [14/Nov/2025 01:49:19] "POST /analyze HTTP/1.1" 500 -
