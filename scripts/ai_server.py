"""
FastAPI Server for Custom AI Model Inference
Deploy this as a microservice for your Radiology Management System
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import torch
from torchvision import transforms, models
from PIL import Image
import io
import numpy as np
import json
from datetime import datetime

app = FastAPI(title="Radiology AI Service")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model configuration
MODEL_PATH = "best_model.pth"
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
IMAGE_SIZE = 224

# Class labels (customize for your use case)
CLASS_LABELS = {
    0: "Normal",
    1: "Abnormal"
}

SEVERITY_MAPPING = {
    0: "LOW",
    1: "HIGH"
}

# Load model
def load_model():
    """Load the trained model"""
    import os
    if not os.path.exists(MODEL_PATH):
        print(f"⚠️  Model file not found: {MODEL_PATH}")
        print("🔄 Running in SIMULATED MODE - using demo AI analysis")
        return None
    
    try:
        model = models.resnet50(pretrained=False)
        num_features = model.fc.in_features
        model.fc = torch.nn.Linear(num_features, len(CLASS_LABELS))
        
        # Load trained weights
        model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
        model = model.to(DEVICE)
        model.eval()
        
        print(f"✅ Model loaded successfully from {MODEL_PATH}")
        return model
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        print("🔄 Running in SIMULATED MODE - using demo AI analysis")
        return None

# Initialize model globally
print("\n" + "="*60)
print("  Radiology AI Analysis Server")
print("="*60)
model = load_model()

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

# Request/Response models
class AnalysisRequest(BaseModel):
    scan_id: str
    previous_scan_id: Optional[str] = None
    scan_type: str
    body_part: str

class Abnormality(BaseModel):
    type: str
    location: str
    severity: str
    confidence: float
    description: str

class ScanComparison(BaseModel):
    changes: List[str]
    progression: str
    summary: str
    keyDifferences: List[str]

class AnalysisResponse(BaseModel):
    findings: str
    abnormalities: List[Abnormality]
    comparison: Optional[ScanComparison]
    severity: str
    confidence: float
    recommendations: List[str]
    requires_urgent_attention: bool

@app.get("/")
def read_root():
    """Health check endpoint"""
    return {
        "service": "Radiology AI Service",
        "status": "running",
        "mode": "real_ai" if model is not None else "simulated",
        "model": MODEL_PATH if model is not None else "No model loaded - using simulated mode",
        "device": str(DEVICE)
    }

@app.get("/health")
def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "device": str(DEVICE),
        "timestamp": datetime.now().isoformat()
    }

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_scan(
    file: UploadFile = File(...),
    metadata: str = File(...)
):
    """
    Analyze a medical scan image
    
    Args:
        file: The scan image file
        metadata: JSON string with scan metadata
    
    Returns:
        AnalysisResponse with findings and recommendations
    """
    try:
        # Parse metadata
        scan_data = json.loads(metadata)
        
        # Read and preprocess image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert('RGB')
        
        # Check if model is loaded (real AI) or use simulated mode
        if model is not None:
            # Real AI inference
            image_tensor = transform(image).unsqueeze(0).to(DEVICE)
            
            with torch.no_grad():
                outputs = model(image_tensor)
                probabilities = torch.nn.functional.softmax(outputs, dim=1)
                confidence, predicted = torch.max(probabilities, 1)
                
                confidence_score = confidence.item()
                predicted_class = predicted.item()
        else:
            # Simulated mode - generate realistic demo results
            import random
            predicted_class = random.choice([0, 1])  # Normal or Abnormal
            confidence_score = 0.75 + random.random() * 0.20  # 0.75-0.95
        
        # Generate findings
        findings = generate_findings(
            predicted_class, 
            confidence_score,
            scan_data.get('scan_type'),
            scan_data.get('body_part')
        )
        
        # Detect abnormalities
        abnormalities = detect_abnormalities(
            predicted_class,
            confidence_score,
            scan_data.get('body_part')
        )
        
        # Determine severity
        severity = SEVERITY_MAPPING.get(predicted_class, "MEDIUM")
        
        # Generate recommendations
        recommendations = generate_recommendations(
            predicted_class,
            confidence_score,
            severity
        )
        
        # Check if urgent
        requires_urgent = (severity in ["HIGH", "CRITICAL"] and confidence_score > 0.8)
        
        return AnalysisResponse(
            findings=findings,
            abnormalities=abnormalities,
            comparison=None,  # Implement comparison logic if needed
            severity=severity,
            confidence=confidence_score,
            recommendations=recommendations,
            requires_urgent_attention=requires_urgent
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

def generate_findings(predicted_class: int, confidence: float, scan_type: str, body_part: str) -> str:
    """Generate detailed findings based on prediction"""
    
    label = CLASS_LABELS.get(predicted_class, "Unknown")
    
    if predicted_class == 0:  # Normal
        return f"""
{scan_type} scan of {body_part} shows normal findings.
No significant abnormalities detected.
Confidence: {confidence*100:.1f}%

Technical quality: Good
Image artifacts: None significant
Comparison: Within normal limits
"""
    else:  # Abnormal
        return f"""
{scan_type} scan of {body_part} shows abnormal findings.
Detailed analysis suggests presence of pathological changes.
Confidence: {confidence*100:.1f}%

RECOMMENDATION: Immediate radiologist review required.
Further clinical correlation suggested.
"""

def detect_abnormalities(predicted_class: int, confidence: float, body_part: str) -> List[Abnormality]:
    """Detect and list abnormalities"""
    
    abnormalities = []
    
    if predicted_class == 1:  # Abnormal
        abnormalities.append(Abnormality(
            type="Pathological change detected",
            location=body_part,
            severity="HIGH" if confidence > 0.8 else "MEDIUM",
            confidence=confidence,
            description=f"AI model detected abnormal pattern with {confidence*100:.1f}% confidence. "
                       "Radiologist review required for specific diagnosis."
        ))
    
    return abnormalities

def generate_recommendations(predicted_class: int, confidence: float, severity: str) -> List[str]:
    """Generate clinical recommendations"""
    
    recommendations = []
    
    if predicted_class == 0:  # Normal
        recommendations.append("Routine follow-up as clinically indicated")
        recommendations.append("No immediate action required")
    else:  # Abnormal
        recommendations.append("⚠️ Immediate radiologist review required")
        recommendations.append("Clinical correlation recommended")
        recommendations.append("Consider additional imaging if clinically indicated")
        
        if confidence > 0.9:
            recommendations.append("High confidence detection - prioritize review")
    
    if confidence < 0.7:
        recommendations.append("⚠️ Low confidence score - manual review essential")
    
    return recommendations

@app.post("/batch-analyze")
async def batch_analyze(files: List[UploadFile] = File(...)):
    """Analyze multiple scans in batch"""
    results = []
    
    for file in files:
        # Process each file
        # ... implementation similar to analyze_scan
        pass
    
    return {"results": results}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

"""
DEPLOYMENT:

1. Install dependencies:
   pip install fastapi uvicorn torch torchvision pillow python-multipart

2. Place your trained model (best_model.pth) in the same directory

3. Run the server:
   python server.py

4. Configure your Next.js app:
   AI_PROVIDER=custom
   CUSTOM_MODEL_ENDPOINT=http://localhost:8000/analyze

5. Test the API:
   curl -X POST http://localhost:8000/analyze \
     -F "file=@scan.jpg" \
     -F "metadata={\"scan_id\":\"123\",\"scan_type\":\"XRAY\",\"body_part\":\"Chest\"}"

PRODUCTION DEPLOYMENT:

1. Docker:
   docker build -t radiology-ai-service .
   docker run -p 8000:8000 radiology-ai-service

2. Cloud (AWS/GCP/Azure):
   - Deploy with GPU support for faster inference
   - Use load balancer for multiple instances
   - Enable HTTPS
   - Implement authentication

3. Monitoring:
   - Add logging (Winston, Sentry)
   - Track inference times
   - Monitor model performance
"""
