# Radiology Management System

A full-stack radiology management system built with Next.js, TypeScript, Prisma, and SQLite. This application allows healthcare professionals to upload, manage, and analyze radiology scans with integrated DICOM viewer support.

## 🚀 Features

### ✅ Fully Functional
- **User Authentication** - Register and login with JWT tokens
- **Scan Upload** - Upload DICOM files with patient information
- **Real-time Dashboard** - View statistics and recent scans
- **Worklist Management** - Track pending scans for analysis
- **Reports History** - Browse completed radiology reports
- **DICOM Viewer** - Built-in medical image viewer
- **🤖 AI-Powered Analysis** - Automatic scan analysis with multiple AI providers (NEW!)
- **📊 Comparative Analysis** - Compare current and previous scans for progression tracking (NEW!)
- **🎯 Smart Diagnosis** - AI-assisted report generation for radiologists (NEW!)
- **Responsive Design** - Mobile-friendly UI with sidebar navigation
- **Database Persistence** - SQLite database with Prisma ORM

### 🎨 Tech Stack
- **Frontend**: Next.js 16.1.6, React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: SQLite (via Prisma ORM)
- **Authentication**: JWT + bcryptjs
- **Image Processing**: Cornerstone.js DICOM viewer
- **AI/ML**: OpenAI GPT-4 Vision, Google Gemini, HuggingFace, Custom Models
- **UI Components**: Radix UI primitives

## 📦 Installation

1. **Dependencies are already installed**. If you need to reinstall:
   ```bash
   npm install
   ```

2. **Database is already configured**. The SQLite database is at:
   ```
   prisma/dev.db
   ```

## 🏃 Running the Application

### Start Development Server
```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

### View Database (Optional)
```bash
npx prisma studio
```

Opens a visual database browser at: **http://localhost:5555**

## 👤 Getting Started

### 1. Register a New User
1. Navigate to http://localhost:3000
2. Click "Create account" on the login page
3. Fill in the registration form:
   - **Full Name**: Your name
   - **Email**: test@example.com (or any email)
   - **Password**: password123 (minimum 6 characters)
   - **Role**: Choose "Radiologist" or "Admin"
4. Click "Register"

### 2. Upload Your First Scan
1. After login, you'll be on the Dashboard
2. Click "Upload Scan" in the sidebar
3. Fill in the form:
   - **Patient ID**: P12345 (any ID)
   - **Patient Name**: John Doe
   - **Scan Type**: Select X-ray, MRI, or CT
   - **Body Part**: Chest, Head, Abdomen, etc. (required)
   - **Priority**: Routine, Normal, or Urgent
4. Upload DICOM files (.dcm or .dicom files)
5. Click "Submit Upload"

### 3. View Your Scans
After uploading, your scan will appear in:
- **Dashboard** - Recent scans section
- **All Scans** - Complete scans list
- **Worklist** - Pending scans (status: PROCESSING)

## 🤖 AI-Powered Scan Analysis (NEW!)

### Overview
This system now includes AI-powered medical scan analysis that can:
- ✅ Automatically analyze medical scans for abnormalities
- ✅ Compare current scans with previous scans to detect progression
- ✅ Generate diagnostic reports with confidence scores
- ✅ Support multiple AI providers (OpenAI, Google AI, HuggingFace, Custom Models)
- ✅ Train your own custom AI model specifically for your data

### Quick Setup

#### 1. Configure AI Provider
Copy the environment example and add your API key:
```bash
cp .env.example .env
```

Edit `.env` and configure your preferred AI provider:
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your-api-key-here
```

#### 2. Run Database Migration
```bash
npx prisma migrate dev --name add-ai-features
npx prisma generate
```

#### 3. Start Using AI Analysis
1. Upload a scan (see "Upload Your First Scan" above)
2. View the scan details
3. Click "Start AI Analysis" button
4. Review AI-generated findings, abnormalities, and recommendations
5. Generate AI-assisted report for radiologist review

### AI Provider Options

| Provider | Cost | Setup Difficulty | Best For |
|----------|------|------------------|----------|
| **OpenAI GPT-4 Vision** | ~$0.01-0.03/image | Easy | General purpose, fast deployment |
| **Google Gemini** | ~$0.0025/image | Easy | Cost-effective solution |
| **HuggingFace** | Free tier available | Medium | Medical-specific models |
| **Custom Model** | Infrastructure cost | Hard | Maximum accuracy, HIPAA compliance |

### Training Your Own AI Model

**Yes, it's absolutely possible!** See [AI_IMPLEMENTATION.md](AI_IMPLEMENTATION.md) for:
- Step-by-step training guide
- Pre-trained medical AI models
- Custom model deployment
- HIPAA compliance considerations
- Training scripts included in `scripts/` directory

### API Endpoints

```bash
# Analyze a scan
POST /api/ai/analyze
{
  "scanId": "scan-123",
  "autoDetectPrevious": true
}

# Get AI analysis results
GET /api/ai/analyze?scanId=scan-123

# Generate AI-assisted report
POST /api/ai/report
{
  "scanId": "scan-123",
  "radiologistName": "Dr. Smith"
}
```

### Learn More
📖 **Complete Documentation**: See [AI_IMPLEMENTATION.md](AI_IMPLEMENTATION.md)
🔧 **Training Scripts**: Check `scripts/train_custom_model.py`
🚀 **Deploy Custom Model**: See `scripts/ai_server.py`

---

## 📁 File Structure

```
Radiology_Management/
├── app/
│   ├── (auth)/
│   │   ├── login/          # Login page
│   │   └── register/       # Registration page
│   ├── dashboard/
│   │   ├── page.tsx        # Main dashboard
│   │   ├── upload/         # Scan upload page
│   │   ├── worklist/       # Pending scans
│   │   ├── scans/          # All scans browser
│   │   ├── report/         # Report viewer
│   │   └── history/        # Reports history
│   ├── api/
│   │   ├── auth/           # Authentication endpoints
│   │   ├── scans/          # Scan management APIs
│   │   └── reports/        # Report APIs
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Landing page
│   └── providers.tsx       # Auth context provider
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── dicom-viewer.tsx    # DICOM image viewer
│   └── report-viewer.tsx   # Report display component
├── lib/
│   ├── auth.ts             # JWT utilities
│   ├── prisma.ts           # Prisma client
│   └── utils.ts            # Helper functions
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── dev.db              # SQLite database file
└── public/
    └── uploads/            # Uploaded DICOM files

```

## 🗄️ Database Schema

### Models
- **User** - User accounts with authentication
- **Scan** - Radiology scans metadata
- **ScanFile** - Uploaded DICOM files
- **Report** - Radiology analysis reports

### Relationships
- User → Scans (uploaded scans)
- User → Reports (created reports)
- Scan → ScanFiles (associated files)
- Scan → Report (one-to-one)

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - User login

### Scans
- `GET /api/scans` - List all scans
- `GET /api/scans/[id]` - Get scan details
- `POST /api/scans/upload` - Upload new scan
- `DELETE /api/scans/[id]` - Delete scan

### Reports
- `GET /api/reports` - List all reports
- `POST /api/reports/submit` - Submit new report
- `GET /api/reports/[id]/download` - Download report PDF

## 📱 Responsive Features

### Mobile Support
- ✅ Hamburger menu navigation
- ✅ Collapsible sidebar
- ✅ Touch-friendly buttons
- ✅ Scrollable tables on small screens
- ✅ Responsive grid layouts (1 col → 2 cols → 4 cols)
- ✅ Adaptive padding and spacing

### Breakpoints
- **Mobile**: < 768px (1 column, hamburger menu)
- **Tablet**: 768px - 1024px (2 columns, sidebar toggle)
- **Desktop**: > 1024px (full sidebar, multi-column grids)

## 🧪 Testing the Application

### Manual Testing Flow
1. **Register & Login**
   - Create account → Login → Verify dashboard access

2. **Upload Flow**
   - Upload scan → Check dashboard → View in worklist

3. **View Data**
   - Browse all scans → View scan details → Check statistics

4. **Database Verification**
   - Run `npx prisma studio`
   - Check User, Scan, ScanFile tables
   - Verify relationships

### Sample DICOM Files
If you need test DICOM files, you can find free samples at:
- https://www.dicomlibrary.com
- https://barre.dev/medical/samples/

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess -Force

# Or use a different port
npm run dev -- -p 3001
```

### Database Locked
```bash
# Remove lock file
Remove-Item .next -Recurse -Force

# Restart server
npm run dev
```

### Prisma Issues
```bash
# Regenerate Prisma Client
npx prisma generate

# Reset database (WARNING: Deletes all data)
npx prisma db push --force-reset
```

## 🔧 Environment Variables

Located in `.env` file:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key-here"
PORT=3000
NODE_ENV=development
```

## 📊 Current Status

### ✅ Completed Features
- [x] Full-stack authentication system
- [x] Database integration (SQLite + Prisma)
- [x] Scan upload with file storage
- [x] Real-time dashboard with statistics
- [x] Responsive UI (mobile/tablet/desktop)
- [x] DICOM viewer integration
- [x] API endpoints for all operations
- [x] Empty states and loading states
- [x] Error handling
- [x] Session management

### 🎯 Ready for Production
This is a **fully functional working project** ready for:
- Development and testing
- Local deployment
- Feature expansion
- Production deployment (with environment updates)

## 📝 Notes

- **Database Location**: `prisma/dev.db`
- **Uploads Folder**: `public/uploads/scans/{scanId}/`
- **Authentication**: JWT tokens stored in localStorage
- **File Types**: Only .dcm and .dicom files accepted
- **Max File Size**: No limit set (configure if needed)

## 🚀 Next Steps (Optional Enhancements)

1. **Add AI Analysis** - Integrate ML model for scan analysis
2. **PDF Reports** - Generate downloadable PDF reports
3. **Email Notifications** - Alert on scan completion
4. **Advanced Search** - Filter by date, type, patient
5. **Export Data** - CSV/Excel export functionality
6. **User Management** - Admin panel for user control
7. **Audit Logs** - Track all system activities
8. **Cloud Storage** - S3/Azure for file storage

---

**Developed By**: DHINESH KUMAR  
**Date**: February 2026  
**Status**: ✅ Production Ready
