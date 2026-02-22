# AI-Powered Scan Analysis - Implementation Guide

## 🤖 Overview

This guide explains how to integrate AI-powered medical scan analysis into your Radiology Management System. The AI can:

- **Analyze individual scans** for abnormalities and findings
- **Compare current and previous scans** to detect progression/improvement
- **Generate diagnostic reports** with confidence scores
- **Support multiple AI providers** (OpenAI, Google AI, HuggingFace, Custom Models)

---

## 📋 Table of Contents

1. [Is Training Your Own AI Possible?](#is-training-your-own-ai-possible)
2. [Quick Start](#quick-start)
3. [AI Provider Options](#ai-provider-options)
4. [Database Schema](#database-schema)
5. [API Endpoints](#api-endpoints)
6. [Frontend Integration](#frontend-integration)
7. [Custom Model Training](#custom-model-training)
8. [Security & Compliance](#security--compliance)
9. [Troubleshooting](#troubleshooting)

---

## Is Training Your Own AI Possible?

### ✅ YES - Multiple Approaches Available

#### **Option 1: Use Pre-trained AI Models (Recommended for Start)**
- **OpenAI GPT-4 Vision**: Best general-purpose vision model
- **Google Gemini Vision**: Strong medical imaging capabilities
- **Microsoft BiomedCLIP**: Specialized for medical images
- **Pros**: Fast setup, no training required, high accuracy
- **Cons**: API costs, data privacy concerns, less customization

#### **Option 2: Fine-tune Existing Medical AI Models**
- Start with models like:
  - **RadImageNet**: Pre-trained on millions of medical images
  - **MedSAM**: Segment Anything Model for medical images
  - **CheXNet**: Pre-trained on chest X-rays
- Fine-tune on your dataset
- **Pros**: Better accuracy for your specific use case
- **Cons**: Requires labeled training data, technical expertise

#### **Option 3: Train Custom AI Model from Scratch**
- Build using frameworks like:
  - **TensorFlow/Keras**
  - **PyTorch**
  - **FastAI**
- **Pros**: Complete control and customization
- **Cons**: Requires large dataset (10,000+ images), expensive GPU infrastructure

### 📊 Training Requirements

| Approach | Dataset Size | Time to Deploy | Cost | Technical Skill |
|----------|-------------|----------------|------|-----------------|
| Pre-trained APIs | None | 1 hour | $0.01-0.10/image | Low |
| Fine-tuning | 1,000-5,000 images | 1-2 weeks | $500-2,000 | Medium |
| From Scratch | 50,000+ images | 3-6 months | $10,000+ | High |

---

## 🚀 Quick Start

### Step 1: Update Database

Run database migration:

```bash
npx prisma migrate dev --name add-ai-features
npx prisma generate
```

### Step 2: Configure Environment

Copy `.env.example` to `.env` and configure your AI provider:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Choose AI provider
AI_PROVIDER=openai

# Add your API key
OPENAI_API_KEY=sk-your-api-key-here
AI_MODEL_VERSION=gpt-4-vision-preview

# AI parameters
AI_MAX_TOKENS=2000 
AI_TEMPERATURE=0.3
```

### Step 3: Install Dependencies (if needed)

The required packages are already in package.json, but if you need to add them:

```bash
npm install
```

### Step 4: Test AI Analysis

Use the API to analyze a scan:

```bash
# Analyze a scan
curl -X POST http://localhost:3000/api/ai/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "scanId": "your-scan-id",
    "autoDetectPrevious": true
  }'
```

---

## 🎯 AI Provider Options

### 1. OpenAI GPT-4 Vision (Recommended)

**Setup:**
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-xxxxx
AI_MODEL_VERSION=gpt-4-vision-preview
```

**Pricing:** ~$0.01-0.03 per image
**Pros:** Best general accuracy, easy integration
**Cons:** Data sent to OpenAI, API dependency

**Get API Key:** https://platform.openai.com/api-keys

---

### 2. Google Gemini Vision

**Setup:**
```env
AI_PROVIDER=google
GOOGLE_AI_API_KEY=xxxxx
```

**Pricing:** Free tier available, then ~$0.0025 per image
**Pros:** Cost-effective, good medical capabilities
**Cons:** Less specialized for medical imaging

**Get API Key:** https://makersuite.google.com/app/apikey

---

### 3. HuggingFace Models

**Setup:**
```env
AI_PROVIDER=huggingface
HUGGINGFACE_API_KEY=hf_xxxxx
HUGGINGFACE_MODEL_ID=microsoft/BiomedCLIP-PubMedBERT_256-vit_base_patch16_224
```

**Pricing:** Free tier available
**Pros:** Medical-specific models, open source
**Cons:** May require more configuration

**Get API Key:** https://huggingface.co/settings/tokens

---

### 4. Custom Trained Model

**Setup:**
```env
AI_PROVIDER=custom
CUSTOM_MODEL_ENDPOINT=http://localhost:8000/analyze
```

See [Custom Model Training](#custom-model-training) section below.

---

## 🗄️ Database Schema

### New Tables

#### `AiAnalysis`
Stores AI analysis results for each scan.

```prisma
model AiAnalysis {
  id                String   @id @default(cuid())
  scanId            String
  previousScanId    String?
  findings          String
  abnormalities     String   // JSON array
  comparison        String?  // JSON object
  severity          String
  confidence        Float
  modelVersion      String
  processingTime    Int
  requiresReview    Boolean
  reviewedBy        String?
  reviewedAt        DateTime?
  createdAt         DateTime
  updatedAt         DateTime
}
```

#### Enhanced `Report` Model
```prisma
model Report {
  // ... existing fields
  isAiGenerated   Boolean
  aiConfidence    Float?
  aiModel         String?
  comparedScanId  String?
}
```

---

## 🔌 API Endpoints

### POST `/api/ai/analyze`

Analyze a scan with AI.

**Request:**
```json
{
  "scanId": "scan-123",
  "previousScanId": "scan-122", // Optional
  "autoDetectPrevious": true     // Auto-find previous scan
}
```

**Response:**
```json
{
  "success": true,
  "analysis": {
    "findings": "Detailed findings...",
    "abnormalities": [
      {
        "type": "Nodule",
        "location": "Right upper lobe",
        "severity": "MEDIUM",
        "confidence": 0.87,
        "description": "Small nodule detected..."
      }
    ],
    "comparison": {
      "progression": "STABLE",
      "summary": "No significant changes...",
      "changes": [],
      "keyDifferences": []
    },
    "severity": "MEDIUM",
    "confidence": 0.85,
    "recommendations": ["Follow-up in 6 months"],
    "requiresUrgentAttention": false,
    "processingTime": 3500
  },
  "comparedWith": "scan-122"
}
```

---

### GET `/api/ai/analyze?scanId=xxx`

Get existing AI analysis results.

**Response:**
```json
{
  "success": true,
  "analyses": [...],
  "latest": { /* most recent analysis */ }
}
```

---

### POST `/api/ai/report`

Generate an AI-assisted report.

**Request:**
```json
{
  "scanId": "scan-123",
  "radiologistName": "Dr. Smith"
}
```

**Response:**
```json
{
  "success": true,
  "message": "AI-assisted report generated successfully"
}
```

---

## 🖥️ Frontend Integration

### Using the AI Analysis Viewer Component

```tsx
import { AIAnalysisViewer } from '@/components/ai-analysis-viewer'

export default function ScanDetailPage() {
  return (
    <div>
      <AIAnalysisViewer 
        scanId="scan-123"
        onGenerateReport={async () => {
          await fetch('/api/ai/report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              scanId: 'scan-123',
              radiologistName: 'Dr. Smith'
            })
          })
        }}
      />
    </div>
  )
}
```

### Adding to Dashboard Scan Detail Page

Update `app/dashboard/scans/[id]/page.tsx`:

```tsx
import { AIAnalysisViewer } from '@/components/ai-analysis-viewer'

export default function ScanDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto py-8">
      <h1>Scan Details</h1>
      
      {/* Existing scan viewer */}
      <DicomViewer scanId={params.id} />
      
      {/* Add AI Analysis */}
      <div className="mt-8">
        <AIAnalysisViewer scanId={params.id} />
      </div>
    </div>
  )
}
```

---

## 🎓 Custom Model Training

### Option 1: Fine-tune on Pre-trained Model

#### Requirements:
- GPU with 16GB+ VRAM (NVIDIA RTX 3090 or better)
- 1,000-5,000 labeled medical images
- Python 3.8+, PyTorch, FastAI

#### Steps:

1. **Prepare Dataset**
```python
# Dataset structure:
# dataset/
#   train/
#     normal/
#     abnormal/
#   val/
#   labels.csv
```

2. **Fine-tune Model**
```python
from fastai.vision.all import *

# Load pre-trained model
learn = cnn_learner(dls, resnet50, metrics=error_rate)

# Fine-tune
learn.fine_tune(10)

# Export
learn.export('model.pkl')
```

3. **Create API Server**
```python
# server.py
from fastapi import FastAPI, File, UploadFile
from fastai.vision.all import *

app = FastAPI()
learn = load_learner('model.pkl')

@app.post("/analyze")
async def analyze(file: UploadFile):
    img = PILImage.create(await file.read())
    pred, pred_idx, probs = learn.predict(img)
    
    return {
        "findings": f"Detected: {pred}",
        "confidence": float(probs[pred_idx]),
        "severity": "HIGH" if probs[pred_idx] > 0.9 else "MEDIUM",
        # ... more fields
    }
```

4. **Run Server**
```bash
uvicorn server:app --host 0.0.0.0 --port 8000
```

5. **Configure App**
```env
AI_PROVIDER=custom
CUSTOM_MODEL_ENDPOINT=http://localhost:8000/analyze
```

---

### Option 2: Use RadImageNet Pre-trained Weights

```python
import torch
import torchvision.models as models

# Load RadImageNet weights
model = models.resnet50(pretrained=False)
weights = torch.load('radimage_resnet50.pth')
model.load_state_dict(weights)

# Fine-tune on your dataset
# ... training code
```

**Download RadImageNet:** https://www.radimagenet.com/

---

### Pre-trained Medical AI Models

1. **CheXNet** - Chest X-ray diagnosis
   - GitHub: https://github.com/arnoweng/CheXNet
   - Trained on 100,000+ chest X-rays

2. **MedSAM** - Medical image segmentation
   - GitHub: https://github.com/bowang-lab/MedSAM
   - Segment abnormalities automatically

3. **BiomedCLIP** - Medical image understanding
   - HuggingFace: microsoft/BiomedCLIP-PubMedBERT_256-vit_base_patch16_224

---

## 🔒 Security & Compliance

### HIPAA Compliance Considerations

1. **Use On-Premise AI (Recommended for Production)**
   - Deploy custom model on your own servers
   - No patient data leaves your infrastructure

2. **If Using Cloud APIs:**
   - ✅ Sign Business Associate Agreement (BAA) with AI provider
   - ✅ Encrypt all data in transit (HTTPS)
   - ✅ De-identify patient information before sending
   - ✅ Log all AI API calls for audit

3. **Access Control**
   - Only RADIOLOGIST role can view AI analyses
   - Implement audit logging

```typescript
// middleware/auth.ts
export function requireRadiologist(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (user.role !== 'RADIOLOGIST' && user.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }
}
```

---

## 🐛 Troubleshooting

### AI Analysis Returns Error

**Problem:** "OpenAI API error: Unauthorized"
**Solution:** Check your `OPENAI_API_KEY` in `.env` file

**Problem:** "No AI analysis found"
**Solution:** Run AI analysis first using the "Start AI Analysis" button

**Problem:** "Failed to read image file"
**Solution:** Ensure DICOM files are properly uploaded and file paths are correct

### Low Confidence Scores

- Try a different AI provider
- Ensure images are high quality
- Check that scan type matches model capabilities

### Slow Processing

- For OpenAI: Use `gpt-4-vision-preview` (faster than `gpt-4-1106-vision-preview`)
- For custom models: Use GPU inference
- Process images in batches

---

## 📚 Additional Resources

### Medical AI Datasets
- **ChestX-ray14:** https://nihcc.app.box.com/v/ChestXray-NIHCC
- **MIMIC-CXR:** https://physionet.org/content/mimic-cxr/
- **RadImageNet:** https://www.radimagenet.com/

### Training Tutorials
- FastAI Medical Imaging: https://docs.fast.ai/medical.imaging.html
- PyTorch Medical Segmentation: https://github.com/MIC-DKFZ/nnUNet

### Research Papers
- "CheXNet: Radiologist-Level Pneumonia Detection"
- "Deep Learning for Medical Image Analysis"

---

## 🎯 Next Steps

1. ✅ **Test with OpenAI first** (easiest setup)
2. ✅ **Collect feedback from radiologists**
3. ✅ **Build labeled dataset** (save AI analyses with radiologist corrections)
4. ✅ **Fine-tune custom model** (using collected data)
5. ✅ **Deploy on-premise** (for HIPAA compliance)

---

## 💡 Tips for Best Results

1. **Provide Context:** The more information you provide (patient history, scan type, body part), the better the AI analysis
2. **Review AI Results:** Always have a radiologist review AI-generated reports
3. **Continuous Improvement:** Save feedback to train better models
4. **Start Simple:** Begin with one scan type (e.g., chest X-rays) before expanding

---

## 📞 Support

For questions or issues:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review API documentation
3. Check AI provider status pages
4. Open an issue in your repository

---

**Remember:** AI is an assistive tool. All diagnoses must be reviewed and confirmed by qualified radiologists.
