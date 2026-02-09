# RADIOLOGY - Radiology Management System Development Guide

## Project Overview

RADIOLOGY is a professional hospital-grade AI-assisted radiology management system built with React, Next.js, and TypeScript. The frontend is production-ready and fully prepared for backend integration.

## Technology Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **UI Components:** shadcn/ui
- **State Management:** React Context + Hooks
- **Charting:** Recharts
- **Icons:** Lucide React

## Project Structure

```
/app
├── (auth)              # Authentication routes (login/register)
├── dashboard           # Protected dashboard routes
│   ├── /              # Main dashboard with metrics
│   ├── /upload        # Scan upload page
│   ├── /worklist      # Pending scans table
│   ├── /report        # Clinical report form
│   └── /history       # Completed reports history
├── api                # Backend route placeholders
│   ├── /auth          # Authentication endpoints
│   └── /scans         # Scan management endpoints
├── providers.tsx      # Auth context and hooks
├── layout.tsx         # Root layout
└── page.tsx           # Home redirect

/components
├── ui/                # shadcn/ui components
└── custom/            # Custom components (if needed)

/lib
└── utils.ts           # Utility functions

/styles
└── globals.css        # Global styles and theme tokens
```

## Key Features

### 1. Authentication System

- **Login Page:** Email/password authentication
- **Register Page:** Role-based user registration (Radiologist/Admin)
- **Auth Context:** Manages user state globally using React Context
- **Protected Routes:** Dashboard routes require authentication

**Files:**
- `/app/(auth)/login/page.tsx`
- `/app/(auth)/register/page.tsx`
- `/app/providers.tsx` - Auth context and hooks

### 2. Radiology Dashboard

Professional overview page showing:
- **Metric Cards:** Total scans, pending, critical, completed
- **Workflow Charts:** Status progression visualization
- **AI Analysis Results:** Normal vs abnormal distribution
- **Quick Actions:** Links to upload, worklist, and reporting
- **Important Banner:** RadiAnt DICOM Viewer notice

### 3. Upload Scan Page

For adding new radiology scans:
- Drag-and-drop DICOM file upload
- Patient information capture
- Scan type selection (X-ray, MRI, CT)
- File validation and upload progress tracking
- Backend-ready form structure

### 4. Radiology Worklist

Radiologist's review queue:
- Searchable table of pending scans
- Critical scans sorted to top
- AI result badges with confidence scores
- Priority and status filtering
- DICOM download and reporting buttons

### 5. Clinical Report Page

Structured clinical reporting:
- Read-only scan information display
- AI analysis reference (with disclaimer)
- Findings, Impression, Conclusion sections
- Submission confirmation dialog
- Backend-ready form handling

### 6. Reports History

Archive of completed reports:
- Filterable report table
- Statistics cards (total, monthly, turnaround time)
- Report preview with patient details
- PDF download functionality
- Read-only access

## Backend Integration Guide

### API Endpoints to Implement

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - Session termination

#### Scans
- `POST /api/scans/upload` - Upload DICOM file
- `GET /api/scans` - List scans with filters
- `GET /api/scans/:id` - Get single scan details
- `DELETE /api/scans/:id` - Delete scan

#### Reports
- `POST /api/reports/submit` - Submit clinical report
- `GET /api/reports` - List reports
- `GET /api/reports/:id` - Get report details
- `PUT /api/reports/:id` - Update report (drafts)
- `GET /api/reports/:id/pdf` - Generate PDF

### Database Schema (Recommended)

**Users Table**
```sql
- id (UUID, PRIMARY KEY)
- email (VARCHAR, UNIQUE)
- password_hash (VARCHAR)
- full_name (VARCHAR)
- role (ENUM: 'radiologist', 'admin')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**Scans Table**
```sql
- id (UUID, PRIMARY KEY)
- patient_id (VARCHAR)
- patient_name (VARCHAR)
- modality (ENUM: 'xray', 'mri', 'ct')
- file_path (VARCHAR)
- ai_result (VARCHAR)
- ai_confidence (DECIMAL)
- status (ENUM: 'uploaded', 'analyzed', 'ready', 'reported')
- uploaded_by (UUID, FK: users.id)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**Reports Table**
```sql
- id (UUID, PRIMARY KEY)
- scan_id (UUID, FK: scans.id)
- radiologist_id (UUID, FK: users.id)
- findings (TEXT)
- impression (TEXT)
- conclusion (TEXT)
- status (ENUM: 'draft', 'finalized')
- created_at (TIMESTAMP)
- finalized_at (TIMESTAMP)
```

## Frontend-to-Backend Data Flow

### Upload Scan Flow
1. User fills patient info and selects DICOM files
2. Frontend validates file format (DICOM only)
3. `POST /api/scans/upload` - Send files and metadata
4. Backend stores DICOM and creates scan record
5. Backend triggers AI analysis service
6. Frontend shows success and navigates to worklist

### Create Report Flow
1. User opens worklist and clicks "Report"
2. Report page loads with scan data (mock for now)
3. User fills findings, impression, conclusion
4. User clicks submit → confirmation dialog
5. `POST /api/reports/submit` - Send report data
6. Backend saves report and updates scan status
7. Frontend shows success and redirects to history

## Development Workflow

### 1. Setup Backend

Replace mock data and API calls:
- Update `/app/api/*` route handlers with real implementations
- Update `/app/providers.tsx` to call actual API endpoints
- Add environment variables for API URLs and secrets

### 2. Database Integration

Choose and setup:
- PostgreSQL (recommended) / MySQL / MongoDB
- ORM (Prisma recommended) or raw queries
- Run migrations for schema

### 3. Authentication Implementation

Replace mock auth with production auth:
- Password hashing (bcrypt)
- JWT tokens or sessions
- Secure cookie handling
- Token refresh logic

### 4. File Storage

Implement DICOM file storage:
- AWS S3 / Azure Blob / Google Cloud Storage
- Or Vercel Blob (easiest with Vercel)
- Implement signed URLs for downloads

### 5. AI Analysis Integration

Connect to AI service:
- OpenAI API or custom ML model
- Process DICOM files
- Store results in database
- Update scan status asynchronously

## Important Notes for Radiologists

### DICOM Viewer
- This dashboard does NOT view DICOM images
- Users should have **RadiAnt DICOM Viewer** installed
- DICOM files are downloaded to local machine for viewing
- Clinical analysis happens in RadiAnt, reporting happens here

### Workflow
1. Upload scans in RADIOLOGY (patient info)
2. Check Worklist for AI-analyzed scans
3. Open DICOM in RadiAnt DICOM Viewer
4. Document findings in RADIOLOGY Report form
5. Submit report (finalized)
6. View archived reports in History

## Best Practices

1. **Backend-Ready:** All forms and data flows are structured for API integration
2. **Error Handling:** Add try-catch and user-friendly error messages
3. **Loading States:** Show loading indicators during API calls
4. **Validation:** Implement both client and server-side validation
5. **Security:** Use HTTPS, secure headers, CORS, input sanitization
6. **Role-Based Access:** Implement RLS or similar for multi-user access
7. **Logging:** Add comprehensive error and action logging

## Environment Variables

Create `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:3000
API_SECRET_KEY=your_secret_key
DATABASE_URL=postgresql://user:password@localhost:5432/radiology
AI_SERVICE_API_KEY=your_api_key
FILE_STORAGE_KEY=your_storage_key
```

## Common Integration Patterns

### Mock to Real Data
Replace mock arrays with API calls:

```typescript
// Before (mock)
const mockScans = [...]

// After (real)
const { data: scans } = useSWR('/api/scans', fetcher)
```

### Mock to Real API
Replace async/setTimeout with real fetch:

```typescript
// Before (mock)
await new Promise(resolve => setTimeout(resolve, 500))
setUser(mockUser)

// After (real)
const response = await fetch('/api/auth/login', { ... })
const data = await response.json()
setUser(data.user)
```

## Deployment

Deploy to Vercel:
```bash
vercel deploy
```

Set environment variables in Vercel dashboard.

## Support

For issues with:
- **Frontend:** Check component props and state flow
- **Backend Integration:** Verify API endpoints and CORS
- **Database:** Check connection strings and migrations
- **Authentication:** Verify token handling and storage

---

Built with care for radiologists. Clean, professional, hospital-grade.
