# 🚀 Quick Start Guide

## ✅ Server Already Running!

Your development server is running at: **http://localhost:3000**

## 📝 First Time Setup (5 Minutes)

### Step 1: Register Your Account

1. Open http://localhost:3000 in your browser
2. You'll be redirected to the login page
3. Click **"Create account"** at the bottom
4. Fill in the registration form:

   ```
   Full Name:     Test User
   Email:         test@example.com
   Password:      password123  (minimum 8 characters!)
   Role:          Radiologist
   ```

5. Click **"Create Account"**
6. ✅ You'll be automatically logged in and redirected to the Dashboard!

### Step 2: Upload Your First Scan

1. Click **"Upload Scan"** in the left sidebar
2. Fill in the patient information:

   ```
   Patient ID:    P001
   Patient Name:  John Doe
   Scan Type:     X-ray (dropdown)
   Body Part:     Chest  (required!)
   Priority:      Normal (dropdown)
   ```

3. **Upload Files:**
   - Drag & drop .dcm files OR click to browse
   - Wait for files to show "success" status
   - Multiple files are supported

4. Click **"Submit Upload"**
5. Click **"View All Scans"** to see your upload!

### Step 3: Explore the Dashboard

After uploading, visit these pages:

- **Dashboard** (`/dashboard`) - See statistics update in real-time
- **Worklist** (`/dashboard/worklist`) - View pending scans
- **All Scans** (`/dashboard/scans`) - Browse all uploaded scans
- **Reports History** (`/dashboard/history`) - View completed reports

## 🧪 Test DICOM Files

Need sample DICOM files for testing? Download from:
- https://www.dicomlibrary.com/
- https://barre.dev/medical/samples/

## 🔍 View Your Data

### In the Browser
Check Prisma Studio (visual database browser):
```bash
npx prisma studio
```
Opens at: http://localhost:5555

### In the App
- **Dashboard** → Recent scans + statistics
- **All Scans** → Complete list with details
- **Worklist** → Filter by type/priority

## 🔐 Account Credentials

### Sample Accounts
```
Email:     test@example.com
Password:  password123
Role:      Radiologist
```

### Create More Accounts
You can register multiple accounts with different roles:
- **RADIOLOGIST** - Analyze and report scans
- **ADMIN** - Full system access
- **TECH** - Upload and manage scans
- **CLINICIAN** - View reports

## ⚙️ Common Tasks

### Restart the Server
```bash
# If the server stops, restart with:
npm run dev
```

### Clear Database (Start Fresh)
```bash
# WARNING: This deletes all data!
npx prisma db push --force-reset
npx prisma generate
npm run dev
```

### Check Database Content
```bash
npx prisma studio
# Then browse tables: User, Scan, ScanFile, Report
```

## 🐛 Troubleshooting

### "Invalid email or password"
- **You haven't registered yet!** Click "Create account" first
- Password must be **at least 8 characters**
- Emails are case-insensitive

### "Port 3000 in use"
```bash
# Kill existing process
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess -Force
npm run dev
```

### "Unable to acquire lock"
```bash
# Clean build cache
Remove-Item .next -Recurse -Force
npm run dev
```

### Upload Not Working
- Ensure **Body Part** field is filled (required!)
- Only .dcm or .dicom files are accepted
- Check you're logged in (token in localStorage)
- Verify file size is reasonable

### Page Shows Empty
- Check browser console for errors (F12)
- Verify you're logged in
- Try logging out and back in
- Check if database has data (Prisma Studio)

## 📱 Mobile Testing

Test responsive design:
1. Press F12 to open DevTools
2. Click device toolbar icon (phone/tablet)
3. Select device (iPhone, iPad, etc.)
4. Test hamburger menu and touch interactions

## 🎯 Feature Checklist

After setup, verify these work:

- [x] Register new account
- [x] Login with credentials
- [x] View dashboard statistics
- [x] Upload DICOM scan
- [x] View uploaded scan in worklist
- [x] See scan in all scans page
- [x] Statistics update automatically
- [x] Data persists after logout
- [x] Mobile menu works
- [x] Tables are scrollable on mobile

## 📖 Full Documentation

- **[README.md](README.md)** - Complete project documentation
- **[TESTING.md](TESTING.md)** - Comprehensive testing checklist
- **API Tests** - See `api-tests.http` file

## 🎉 You're All Set!

Your radiology management system is now fully functional with:
- ✅ Authentication working
- ✅ Database connected
- ✅ Upload system ready
- ✅ Dashboard displaying data
- ✅ Responsive design
- ✅ All features operational

**Start by registering at:** http://localhost:3000

---

**Need Help?** Check the error logs in the terminal or browser console (F12)
