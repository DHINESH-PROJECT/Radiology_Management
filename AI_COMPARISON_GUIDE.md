# AI Comparative Scan Analysis - User Guide

## Overview
The AI Comparative Scan Analysis feature allows you to upload two medical scans (previous and current) and get an AI-powered comparison report in a professional document format.

## How to Use

### 1. Access the Feature
Navigate to: **Dashboard → AI Comparison**
Or visit: `http://localhost:3000/dashboard/ai-comparison`

### 2. Upload Scans

#### Previous Scan
- Click on the "Previous Scan" upload area
- Select the baseline/older scan file
- Supported formats: JPEG, PNG, DICOM
- Max file size: 50MB

#### Current Scan
- Click on the "Current Scan" upload area  
- Select the new/recent scan file
- Same format requirements as previous scan

### 3. Enter Patient Information
Fill in the required fields:
- **Patient Name**: Full name of the patient
- **Patient ID**: Unique patient identifier
- **Scan Type**: Select from X-Ray, CT, or MRI
- **Body Part**: Enter the body part being scanned (e.g., Chest, Head, Abdomen)

### 4. Analyze Scans
Click the **"Analyze & Compare Scans"** button to start the AI analysis.

The AI will:
- Analyze both scans independently
- Compare findings between the two scans
- Identify changes and progression
- Generate a comprehensive report

### 5. View the Report

The generated report includes:

#### Patient Information
- Patient demographics
- Scan details and dates

#### Comparison Summary
- Overall progression status (Improving/Stable/Progressive)
- Quick summary of changes

#### Individual Scan Findings
- **Previous Scan**: Original findings, severity, confidence
- **Current Scan**: New findings, severity, confidence
- Side-by-side comparison

#### Key Changes
- List of specific changes detected
- Progression or improvement indicators

#### Severity Assessment
- Previous vs Current severity comparison
- Visual severity indicators with color coding

#### Clinical Recommendations
- AI-generated recommendations based on findings
- Follow-up suggestions
- Urgency indicators

### 6. Download as PDF
Click the **"Download PDF"** button to save the report as a PDF file.

The system uses the browser's print-to-PDF functionality to create a professional document.

## Features

✅ **Dual Scan Upload** - Upload and compare two scans simultaneously

✅ **AI-Powered Analysis** - Automatic analysis of both scans

✅ **Comparative Analysis** - Identifies progression, stability, or improvement

✅ **Professional Report** - Document-style formatted report

✅ **PDF Export** - Download report as PDF for sharing

✅ **Severity Tracking** - Visual indicators for severity changes

✅ **Confidence Scores** - AI confidence levels for findings

✅ **Clinical Recommendations** - AI-generated next steps

## Report Sections Explained

### Progression Status
- **Improving**: Findings show positive changes
- **Stable**: No significant changes detected
- **Progressive (Worsening)**: Findings show concerning changes

### Severity Levels
- **LOW** 🟢: Minimal or no abnormalities
- **MEDIUM** 🟡: Non-urgent findings
- **HIGH** 🟠: Significant findings requiring attention
- **CRITICAL** 🔴: Urgent findings requiring immediate action

### Confidence Score
Indicates how confident the AI is in its analysis:
- **90-100%**: Very high confidence
- **75-89%**: Good confidence
- **Below 75%**: Lower confidence - manual review recommended

## Tips for Best Results

1. **Use Similar Views**: Compare scans of the same body part and angle
2. **Good Quality Images**: Higher quality images produce better analysis
3. **Consistent Scan Types**: Compare same modality (X-Ray to X-Ray, CT to CT)
4. **Accurate Patient Info**: Ensure patient details are correct for proper reporting
5. **Review AI Results**: Always have a qualified radiologist review AI findings

## Example Use Cases

### 1. Cancer Follow-up
- Upload baseline scan before treatment
- Upload current scan after treatment
- Track tumor size changes and treatment response

### 2. Fracture Healing
- Upload initial fracture scan
- Upload follow-up scan
- Monitor healing progress

### 3. Infection Monitoring
- Upload scan showing infection
- Upload follow-up after antibiotics
- Assess treatment effectiveness

### 4. Chronic Condition Tracking
- Upload previous scan from 6 months ago
- Upload current scan
- Monitor disease progression or stability

## Current Mode: Simulated AI

The system currently runs in **simulated mode**, which means:
- AI generates realistic demo findings
- Comparison logic is functional
- Perfect for testing the workflow
- No trained model required

### To Use Real AI:
1. Train a model using the training script
2. Model will be automatically detected
3. Real AI analysis will be used instead

## Important Notes

⚠️ **Medical Disclaimer**: This AI feature is a diagnostic aid and requires radiologist review before clinical use.

⚠️ **Not a Replacement**: AI analysis should not replace professional medical judgment.

⚠️ **Review Required**: All AI-generated reports must be reviewed and approved by qualified radiologists.

⚠️ **Regulatory Compliance**: Ensure compliance with local medical device regulations before clinical deployment.

## Troubleshooting

### Scans Won't Upload
- Check file format (JPEG, PNG, DICOM)
- Verify file size is under 50MB
- Ensure browser supports file uploads

### Analysis Fails
- Make sure both scans are uploaded
- Fill in all patient information fields
- Check that AI server is running (`http://localhost:8000`)

### PDF Download Not Working
- Use browser's print function (Ctrl+P)
- Select "Save as PDF" destination
- Adjust print settings if needed

### Report Looks Wrong
- Ensure browser window is adequate size
- Refresh the page and try again
- Clear browser cache

## Support

For questions or issues:
- Check the main AI documentation: [AI_FEATURE_DOCUMENTATION.md](../../../AI_FEATURE_DOCUMENTATION.md)
- Verify AI server is running: Visit `http://localhost:8000/health`
- Review the quick start guide: [AI_QUICK_START.md](../../../AI_QUICK_START.md)

## Next Steps

1. Try the feature with test scans
2. Review the generated reports
3. Customize the report format as needed
4. Train a real AI model for production use
5. Integrate with your clinical workflow

---

**Created**: February 16, 2026  
**Version**: 1.0.0  
**Status**: ✅ Fully Functional (Simulated Mode)
