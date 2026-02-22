'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Activity, Upload, FileText, Users, Eye } from 'lucide-react'
import Link from 'next/link'
import { ReportViewer } from '@/components/report-viewer'

interface RecentScan {
  id: string
  patientName: string
  patientId: string
  scanType: string
  studyDate: string
  status: 'COMPLETED' | 'PENDING' | 'PROCESSING'
  report?: {
    id: string
    findings: string
    impression: string
    recommendations: string
    radiologistName: string
  }
}

interface ReportData {
  id: string
  patientName: string
  patientId: string
  scanType: string
  date: string
  findings: string
  impression: string
  recommendations: string
  radiologist: string
}

interface DashboardStats {
  totalScans: number
  pendingScans: number
  reportsGenerated: number
  activePatients: number
}

export default function DashboardPage() {
  const [selectedReport, setSelectedReport] = useState<ReportData | null>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [recentScans, setRecentScans] = useState<RecentScan[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    totalScans: 0,
    pendingScans: 0,
    reportsGenerated: 0,
    activePatients: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
    
    // Auto-refresh when window gains focus
    const handleFocus = () => {
      fetchDashboardData()
    }
    
    // Listen for scan upload events from upload page
    const handleScanUploaded = () => {
      fetchDashboardData()
    }
    
    window.addEventListener('focus', handleFocus)
    window.addEventListener('scanUploaded', handleScanUploaded)
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData()
    }, 30000)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('scanUploaded', handleScanUploaded)
      clearInterval(interval)
    }
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch recent scans
      const scansResponse = await fetch('/api/scans')
      if (scansResponse.ok) {
        const data = await scansResponse.json()
        const scansData = data.scans || []
        setRecentScans(scansData.slice(0, 5)) // Get latest 5 scans
        
        // Calculate stats from data
        const totalScans = scansData.length
        const pendingScans = scansData.filter((s: RecentScan) => s.status === 'PENDING').length
        const reportsGenerated = scansData.filter((s: RecentScan) => s.report).length
        const uniquePatients = new Set(scansData.map((s: RecentScan) => s.patientId)).size
        
        setStats({
          totalScans,
          pendingScans,
          reportsGenerated,
          activePatients: uniquePatients
        })
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewScan = (scan: RecentScan) => {
    console.log('=== handleViewScan called ===')
    console.log('Scan object:', scan)
    console.log('Has report?', !!scan.report)
    console.log('Report ID:', scan.report?.id)
    console.log('Report ID type:', typeof scan.report?.id)
    
    if (!scan.report) {
      console.warn('No report found for scan:', scan.id)
      return
    }
    
    if (!scan.report.id) {
      console.error('Report exists but has no ID!', scan.report)
      return
    }
    
    // Transform scan data to match ReportViewer interface
    const reportData: ReportData = {
      id: scan.report.id, // Use the actual report ID, not the scan ID
      patientName: scan.patientName,
      patientId: scan.patientId,
      scanType: scan.scanType,
      date: new Date(scan.studyDate).toLocaleDateString(),
      findings: scan.report.findings,
      impression: scan.report.impression,
      recommendations: scan.report.recommendations,
      radiologist: scan.report.radiologistName,
    }
    
    console.log('Opening report viewer with data:', reportData)
    console.log('Report data keys:', Object.keys(reportData))
    setSelectedReport(reportData)
    setIsViewerOpen(true)
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome to Radiology Management System</p>
        </div>
        <Button onClick={fetchDashboardData} variant="outline" disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Scans
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {loading ? '-' : stats.totalScans}
            </div>
            <p className="text-xs text-muted-foreground">All scans in system</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Analysis
            </CardTitle>
            <Upload className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {loading ? '-' : stats.pendingScans}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting processing</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Reports Generated
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {loading ? '-' : stats.reportsGenerated}
            </div>
            <p className="text-xs text-muted-foreground">Completed reports</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Patients
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {loading ? '-' : stats.activePatients}
            </div>
            <p className="text-xs text-muted-foreground">Unique patients</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Scans */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Recent Scans</CardTitle>
          <CardDescription>Latest radiology scans in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading scans...</div>
          ) : recentScans.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No scans found.</p>
              <Link href="/dashboard/upload" className="mt-4 inline-block">
                <Button>Upload First Scan</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentScans.map(scan => (
                <div
                  key={scan.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{scan.patientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {scan.scanType} • {new Date(scan.studyDate).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          scan.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : scan.status === 'PROCESSING'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        }`}
                      >
                        {scan.status.charAt(0) + scan.status.slice(1).toLowerCase()}
                      </span>
                    </div>
                  </div>
                  {scan.report && (
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={() => handleViewScan(scan)}
                      >
                        <Eye className="w-3 h-3" />
                        View Report
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!loading && recentScans.length > 0 && (
            <div className="mt-4 text-center">
              <Link href="/dashboard/scans">
                <Button variant="outline">View All Scans</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border hover:border-primary transition-colors cursor-pointer">
          <Link href="/dashboard/upload">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Upload className="w-5 h-5" />
                Upload New Scan
              </CardTitle>
              <CardDescription>Add new radiology scans to the system</CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="border-border hover:border-primary transition-colors cursor-pointer">
          <Link href="/dashboard/scans">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Activity className="w-5 h-5" />
                View All Scans
              </CardTitle>
              <CardDescription>Browse and manage all scans</CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="border-border hover:border-primary transition-colors cursor-pointer">
          <Link href="/dashboard/reports">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <FileText className="w-5 h-5" />
                Generate Reports
              </CardTitle>
              <CardDescription>Create and download reports</CardDescription>
            </CardHeader>
          </Link>
        </Card>
      </div>

      {/* Report Viewer Modal */}
      {selectedReport && (
        <ReportViewer
          report={selectedReport}
          open={isViewerOpen}
          onOpenChange={setIsViewerOpen}
        />
      )}
    </div>
  )
}
