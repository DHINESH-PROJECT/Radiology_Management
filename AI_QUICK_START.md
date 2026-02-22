# Quick Start Guide: AI Feature Setup

## 🚀 Get AI Analysis Running in 5 Minutes

### Step 1: Install Dependencies

```bash
# Install Python packages
pip install -r requirements.txt
```

### Step 2: Start the AI Server

```bash
# In a new terminal
python scripts/ai_server.py
```

You should see:
```
============================================================
Starting Radiology AI Analysis Server
============================================================
✗ Model file not found: models/radiology_ai_model.h5
  Using simulated AI analysis mode
Server ready to accept requests
============================================================

INFO:     Started server process
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Step 3: Access the Dashboard

1. Make sure your Next.js dev server is running:
```bash
npm run dev
```

2. Navigate to: **http://localhost:3000/dashboard/ai-analysis**

3. You'll see the AI Analysis Dashboard!

## ✅ Testing the AI Feature

### Test 1: Analyze a Scan

1. Go to `/dashboard/upload`
2. Upload a test scan (any medical image)
3. After upload, the AI will automatically analyze it
4. Check `/dashboard/ai-analysis` to see results

### Test 2: Manual Analysis Trigger

```bash
# Using curl or your API client
POST http://localhost:3000/api/ai/analyze
Content-Type: application/json

{
  "scanId": "your_scan_id",
  "autoDetectPrevious": true
}
```

### Test 3: Review AI Findings

1. Navigate to `/dashboard/ai-analysis`
2. Click on any pending analysis
3. Review the AI findings
4. Click "Approve & Generate Report"

## 🔧 Current Mode: SIMULATED AI

The system is currently running in **simulated mode** because:
- No trained model exists yet at `models/radiology_ai_model.h5`
- The AI server generates realistic demo findings
- Perfect for development and testing!

### What Simulated Mode Provides:
- ✅ Realistic diagnostic findings
- ✅ Varied abnormality detection
- ✅ Severity classification
- ✅ Confidence scoring
- ✅ Comparison analysis
- ✅ Full workflow testing

## 📊 Training a Real Model (Optional)

To train your own AI model:

### 1. Prepare Dataset
```
data/
├── train/
│   ├── normal/        (100+ images)
│   ├── fracture/      (100+ images)
│   ├── mass/          (100+ images)
│   └── ...
└── val/
    ├── normal/        (20+ images)
    ├── fracture/      (20+ images)
    └── ...
```

### 2. Run Training
```bash
python scripts/train_custom_model.py
```

### 3. Model Will Be Saved
```
models/
├── radiology_ai_model.h5
└── radiology_ai_model_metadata.json
```

### 4. Restart AI Server
The server will automatically detect and load the trained model!

## 🎯 Key Features to Try

### 1. AI Analysis Dashboard
**URL:** `/dashboard/ai-analysis`

Features:
- View all AI analyses
- Filter by status (Pending/Reviewed)
- Review and approve findings
- Edit AI-generated findings
- Compare with previous scans

### 2. API Endpoints

#### Analyze Scan
```bash
POST /api/ai/analyze
{
  "scanId": "scan_123",
  "autoDetectPrevious": true
}
```

#### Review Analysis
```bash
POST /api/ai/review
{
  "analysisId": "analysis_123",
  "approved": true
}
```

#### Get Pending Reviews
```bash
GET /api/ai/review?requiresReview=true
```

### 3. Database Records

Check your database:
```bash
npx prisma studio
```

Navigate to `AiAnalysis` table to see:
- All AI analyses
- Findings and abnormalities
- Confidence scores
- Review status

## 🔍 Sample AI Output

When you analyze a chest X-ray, expect output like:

```json
{
  "findings": "Chest X-ray demonstrates subtle opacity in the right lower lobe...",
  "abnormalities": [
    {
      "type": "Opacity",
      "location": "chest - Region 1",
      "severity": "MEDIUM",
      "confidence": 0.87,
      "description": "Opacity detected in chest with medium severity"
    }
  ],
  "severity": "HIGH",
  "confidence": 0.89,
  "modelVersion": "1.0.0-simulated",
  "requiresReview": true
}
```

## 🎨 Dashboard Preview

The AI Analysis Dashboard includes:

1. **Analysis Queue**
   - List of all AI analyses
   - Color-coded severity badges
   - Confidence indicators
   - Review status

2. **Analysis Details**
   - Patient information
   - Scan metadata
   - AI findings (editable)
   - Detected abnormalities
   - Comparison with previous scans

3. **Review Actions**
   - Approve & Generate Report
   - Mark as Reviewed
   - Edit Findings

## ⚡ Performance

Current simulated AI performance:
- **Processing Time**: < 100ms per scan
- **Confidence Range**: 75-95%
- **Severity Distribution**: Realistic clinical scenarios
- **Abnormality Detection**: Random (60% detection rate)

With real trained model:
- **Processing Time**: 500-2000ms (depends on GPU)
- **Confidence**: Based on model performance
- **Accuracy**: Depends on training data quality

## 🐛 Troubleshooting

### AI Server Not Starting?
```bash
# Check Python version
python --version  # Need 3.9+

# Install dependencies
pip install fastapi uvicorn python-multipart pillow numpy

# Start server with debug
python scripts/ai_server.py
```

### No Analyses Showing?
1. Make sure you've uploaded scans
2. Trigger analysis via `/api/ai/analyze`
3. Check browser console for errors
4. Verify database connection

### Can't Approve Analysis?
1. Make sure you're logged in
2. Check user role (should be RADIOLOGIST or ADMIN)
3. Verify analysis hasn't been reviewed already

## 📚 Next Steps

1. **Explore the Dashboard**
   - Upload test scans
   - Generate AI analyses
   - Review and approve findings

2. **Customize AI Behavior**
   - Edit `scripts/ai_server.py`
   - Modify finding templates
   - Adjust confidence thresholds

3. **Integrate with Your Workflow**
   - Auto-trigger on upload
   - Email notifications for high-severity
   - Export reports to PDF

4. **Train Real Model**
   - Collect labeled medical images
   - Run training script
   - Deploy production model

## 🎓 Learning Resources

- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **TensorFlow Guide**: https://www.tensorflow.org/tutorials
- **Medical AI**: https://github.com/Project-MONAI/MONAI
- **Prisma Docs**: https://www.prisma.io/docs

## 💡 Tips

1. **Development**: Use simulated mode for testing UI/UX
2. **Testing**: Create multiple test scans to see varied AI outputs
3. **Production**: Train on real data before clinical use
4. **Monitoring**: Track AI confidence and radiologist agreement

## ✨ You're Ready!

The AI feature is now set up and running in simulated mode. Start analyzing scans and exploring the AI-assisted diagnostic workflow!

For detailed information, see [AI_FEATURE_DOCUMENTATION.md](AI_FEATURE_DOCUMENTATION.md)
