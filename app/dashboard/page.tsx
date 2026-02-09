'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Activity, Upload, FileText, Users, Eye, Download } from 'lucide-react'
import Link from 'next/link'
import { ReportViewer } from '@/components/report-viewer'

interface RecentScan {
  id: string
  patientName: string
  patientId: string
  scanType: string
  date: string
  status: 'completed' | 'pending' | 'processing'
  findings: string
  impression: string
  recommendations: string
  radiologist: string
}

export default function DashboardPage() {
  const [selectedReport, setSelectedReport] = useState<RecentScan | null>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)

  const recentScans: RecentScan[] = [
    {
      id: '1',
      patientName: 'John Doe',
      patientId: 'P12345',
      scanType: 'X-Ray',
      date: '2026-02-08',
      status: 'completed',
      findings: 'No acute cardiopulmonary abnormality. The heart size is within normal limits. Both lungs are clear without evidence of pneumonia, pleural effusion, or pneumothorax.',
      impression: 'Normal chest X-ray.',
      recommendations: 'No acute findings. Follow-up imaging as clinically indicated.',
      radiologist: 'Dr. Smith',
    },
    {
      id: '2',
      patientName: 'Jane Smith',
      patientId: 'P12346',
      scanType: 'MRI',
      date: '2026-02-07',
      status: 'processing',
      findings: 'MRI brain scan in progress. Initial images show normal brain parenchyma.',
      impression: 'Preliminary findings appear normal. Awaiting complete analysis.',
      recommendations: 'Complete scan sequence and detailed analysis pending.',
      radiologist: 'Dr. Johnson',
    },
    {
      id: '3',
      patientName: 'Bob Johnson',
      patientId: 'P12347',
      scanType: 'CT Scan',
      date: '2026-02-06',
      status: 'pending',
      findings: 'CT scan scheduled. Patient preparation instructions provided.',
      impression: 'Scan pending.',
      recommendations: 'Complete CT scan as scheduled.',
      radiologist: 'Pending',
    },
  ]

  const handleViewScan = (scan: RecentScan) => {
    setSelectedReport(scan)
    setIsViewerOpen(true)
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome to Radiology Management System</p>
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
            <div className="text-2xl font-bold text-foreground">1,284</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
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
            <div className="text-2xl font-bold text-foreground">48</div>
            <p className="text-xs text-muted-foreground">-8% from last month</p>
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
            <div className="text-2xl font-bold text-foreground">892</div>
            <p className="text-xs text-muted-foreground">+18% from last month</p>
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
            <div className="text-2xl font-bold text-foreground">573</div>
            <p className="text-xs text-muted-foreground">+5% from last month</p>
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
                        {scan.scanType} • {scan.date}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        scan.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : scan.status === 'processing'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {scan.status.charAt(0).toUpperCase() + scan.status.slice(1)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1"
                    onClick={() => handleViewScan(scan)}
                  >
                    <Eye className="w-3 h-3" />
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 text-center">
            <Link href="/dashboard/scans">
              <Button variant="outline">View All Scans</Button>
            </Link>
          </div>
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
