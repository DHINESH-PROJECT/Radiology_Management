# AI-Powered Scan Analysis Feature

## Overview

This Radiology Management System now includes a comprehensive AI-powered diagnostic assistant that analyzes medical scans and provides preliminary findings for radiologist review.

## Features

### 🧠 AI Capabilities

1. **Automated Scan Analysis**
   - Deep learning-based image analysis
   - Multi-class abnormality detection
   - Confidence scoring for findings
   - Processing time: ~500ms per scan

2. **Comparative Analysis**
   - Automatic detection of previous patient scans
   - Side-by-side comparison capabilities
   - Trend analysis over time
   - Progressive/regressive finding detection

3. **Severity Classification**
   - LOW: Minimal or no findings
   - MEDIUM: Non-urgent abnormalities
   - HIGH: Significant findings requiring attention
   - CRITICAL: Urgent findings requiring immediate action

4. **Multi-Task Learning**
   - Abnormality classification
   - Severity assessment
   - Confidence estimation
   - Region of interest localization

### 📊 Dashboard Features

- **AI Analysis Queue**: View all pending AI analyses
- **Review Workflow**: Approve or modify AI findings
- **Abnormality Visualization**: Detailed view of detected abnormalities
- **Comparison View**: Side-by-side scan comparisons
- **Report Generation**: Auto-generate diagnostic reports from AI findings

## Architecture

```
┌─────────────────┐
│  Next.js App    │
│  (Frontend)     │
└────────┬────────┘
         │
         ├──► /api/ai/analyze (Trigger AI)
         ├──► /api/ai/review  (Review Results)
         │
         ▼
┌─────────────────┐
│   PostgreSQL/   │
│   SQLite DB     │
│  (AiAnalysis)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Python AI      │
│  Server         │
│  (FastAPI)      │
│  Port 8000      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  TensorFlow/    │
│  PyTorch Model  │
│  (Deep Learning)│
└─────────────────┘
```

## Installation & Setup

### Prerequisites

- Node.js 18+ (for Next.js)
- Python 3.9+ (for AI server)
- CUDA-enabled GPU (optional, for faster training)

### 1. Install Python Dependencies

```bash
# Navigate to project root
cd Radiology_Management

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install required packages
pip install -r requirements.txt
```

### 2. Install Additional AI Libraries

```bash
pip install tensorflow==2.15.0
pip install torch torchvision
pip install fastapi uvicorn
pip install python-multipart
pip install opencv-python
pip install pillow
pip install numpy
pip install scikit-learn
```

### 3. Set Up Environment Variables

Create or update `.env.local`:

```env
# Database
DATABASE_URL="file:./prisma/dev.db"

# AI Service
AI_SERVICE_URL="http://localhost:8000"
AI_MODEL_PATH="./models/radiology_ai_model.h5"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Run Database Migration

```bash
npx prisma migrate dev --name add_ai_features
npx prisma generate
```

### 5. Start the AI Server

```bash
# In a separate terminal
cd scripts
python ai_server.py

# Server will start on http://localhost:8000
# Visit http://localhost:8000/docs for API documentation
```

### 6. Start Next.js Development Server

```bash
npm run dev
# or
pnpm dev
```

## Training Your Custom Model

### Data Preparation

1. **Organize Your Dataset**

```
data/
├── train/
│   ├── normal/
│   │   ├── scan_001.jpg
│   │   ├── scan_002.jpg
│   │   └── ...
│   ├── fracture/
│   ├── mass/
│   ├── infection/
│   └── ...
└── val/
    ├── normal/
    ├── fracture/
    └── ...
```

2. **Dataset Requirements**
   - Minimum: 1,000 images per class
   - Recommended: 10,000+ images per class
   - Image format: JPEG, PNG, DICOM
   - Size: 512x512 pixels (will be resized)
   - Balance: Equal distribution across classes

### Training Process

```bash
# Edit train_custom_model.py configuration
python scripts/train_custom_model.py
```

**Training Configuration:**
```python
CONFIG = {
    'image_size': 512,
    'batch_size': 16,
    'epochs': 50,
    'learning_rate': 0.0001,
    'num_classes': 10,  # Adjust based on your dataset
}
```

### Model Performance Monitoring

Use TensorBoard to monitor training:

```bash
tensorboard --logdir=logs/
```

## Using the AI Feature

### 1. Analyze a Scan

```typescript
// Trigger AI analysis
const response = await fetch('/api/ai/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    scanId: 'scan_id_here',
    autoDetectPrevious: true, // Auto-find previous scans
  }),
});

const { analysis } = await response.json();
```

### 2. Review AI Findings

Navigate to: `/dashboard/ai-analysis`

**Workflow:**
1. View pending AI analyses
2. Review findings and abnormalities
3. Modify findings if needed
4. Approve to generate final report

### 3. Compare Scans

```typescript
// Analyze with comparison
const response = await fetch('/api/ai/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    scanId: 'current_scan_id',
    previousScanId: 'previous_scan_id',
  }),
});
```

## API Endpoints

### POST /api/ai/analyze
Trigger AI analysis for a scan

**Request:**
```json
{
  "scanId": "string",
  "previousScanId": "string (optional)",
  "autoDetectPrevious": "boolean",
  "forceReanalysis": "boolean"
}
```

**Response:**
```json
{
  "success": true,
  "analysis": {
    "findings": "string",
    "abnormalities": [],
    "severity": "LOW | MEDIUM | HIGH | CRITICAL",
    "confidence": 0.95,
    "processingTime": 500
  }
}
```

### POST /api/ai/review
Review and approve AI analysis

**Request:**
```json
{
  "analysisId": "string",
  "approved": true,
  "modifiedFindings": "string (optional)"
}
```

### GET /api/ai/review?requiresReview=true
Get all analyses requiring review

## Database Schema

### AiAnalysis Table

```prisma
model AiAnalysis {
  id                String   @id @default(cuid())
  scanId            String
  previousScanId    String?
  findings          String
  abnormalities     String    // JSON array
  comparison        String?
  severity          String    // LOW, MEDIUM, HIGH, CRITICAL
  confidence        Float     // 0-1
  modelVersion      String
  processingTime    Int       // milliseconds
  requiresReview    Boolean   @default(true)
  reviewedBy        String?
  reviewedAt        DateTime?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
}
```

## Production Deployment

### Model Optimization

1. **Quantization**: Reduce model size by 4x
```python
import tensorflow as tf
converter = tf.lite.TFLiteConverter.from_saved_model('model_path')
converter.optimizations = [tf.lite.Optimize.DEFAULT]
tflite_model = converter.convert()
```

2. **ONNX Conversion**: Cross-platform deployment
```bash
pip install tf2onnx
python -m tf2onnx.convert --saved-model model_path --output model.onnx
```

### Deployment Checklist

- [ ] Train model on production dataset (10,000+ images)
- [ ] Validate model performance (AUC > 0.90)
- [ ] Set up GPU instance for inference
- [ ] Configure load balancing for AI server
- [ ] Set up monitoring and logging
- [ ] Implement model versioning
- [ ] Add audit trail for AI decisions
- [ ] Configure backup/failover

### Security Considerations

1. **Data Privacy**
   - PHI encryption at rest and in transit
   - Anonymize data sent to AI service
   - Audit logs for all AI accesses

2. **Model Security**
   - Store models in secure location
   - Version control for models
   - Regular security audits

3. **Access Control**
   - Only authorized radiologists can review
   - Role-based access to AI features
   - Audit trail for approvals

## Clinical Validation

### FDA/Regulatory Requirements

⚠️ **Important**: This AI feature is designed as a **diagnostic aid** and requires:

1. Clinical validation studies
2. Radiologist oversight and approval
3. Compliance with local medical device regulations
4. Regular performance monitoring
5. Incident reporting system

### Performance Metrics

Monitor these metrics in production:

- **Sensitivity**: True positive rate
- **Specificity**: True negative rate
- **AUC-ROC**: Overall discriminative ability
- **False Positive Rate**: Minimize unnecessary alerts
- **Processing Time**: Maintain < 5s per scan
- **Radiologist Agreement**: Track approval rate

## Troubleshooting

### AI Server Won't Start

```bash
# Check Python version
python --version  # Should be 3.9+

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Check port availability
netstat -ano | findstr :8000
```

### Low AI Confidence

- Ensure image quality is good
- Check if scan type is supported
- Verify model is trained on similar data
- Consider retraining with more diverse dataset

### Slow Processing

- Use GPU for inference
- Reduce batch size
- Optimize model (quantization)
- Use smaller input size (256x256)

## Roadmap

### Phase 1: Foundation ✅
- [x] Database schema
- [x] API endpoints
- [x] Basic AI integration
- [x] Review dashboard

### Phase 2: Training
- [ ] Collect labeled dataset
- [ ] Train production model
- [ ] Validate performance
- [ ] Deploy model

### Phase 3: Advanced Features
- [ ] GradCAM visualization
- [ ] Multi-modal fusion (CT + MRI)
- [ ] Natural language report generation
- [ ] Real-time streaming analysis

### Phase 4: Clinical Deployment
- [ ] Clinical validation study
- [ ] Regulatory approval
- [ ] Production deployment
- [ ] Continuous monitoring

## Support

For questions or issues:
- Check the troubleshooting section
- Review API documentation at `http://localhost:8000/docs`
- Contact development team

## License

This AI feature is provided as-is for educational and research purposes.
For clinical use, ensure compliance with local regulations.
