'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Download, Eye, Search, FileText } from 'lucide-react'
import { ReportViewer } from '@/components/report-viewer'

interface Report {
  id: string
  patientName: string
  patientId: string
  scanType: string
  date: string
  findings: string
  impression: string
  recommendations: string
  radiologist: string
  status: 'completed' | 'pending' | 'reviewed'
}

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)

  // Sample data - replace with API call
  const [reports] = useState<Report[]>([
    {
      id: '1',
      patientName: 'John Doe',
      patientId: 'P12345',
      scanType: 'xray',
      date: '2026-02-08',
      findings: 'No acute cardiopulmonary abnormality. The heart size is within normal limits. Both lungs are clear without evidence of pneumonia, pleural effusion, or pneumothorax.',
      impression: 'Normal chest X-ray.',
      recommendations: 'No acute findings. Follow-up imaging as clinically indicated.',
      radiologist: 'Dr. Smith',
      status: 'completed',
    },
    {
      id: '2',
      patientName: 'Jane Smith',
      patientId: 'P12346',
      scanType: 'mri',
      date: '2026-02-07',
      findings: 'MRI of the brain shows no abnormal signal intensity lesions in the supratentorial or infratentorial compartments.',
      impression: 'Normal brain MRI.',
      recommendations: 'No acute intracranial abnormality.',
      radiologist: 'Dr. Johnson',
      status: 'completed',
    },
  ])

  const filteredReports = reports.filter(report =>
    report.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    report.patientId.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleViewReport = (report: Report) => {
    setSelectedReport(report)
    setIsViewerOpen(true)
  }

  const handleDownloadReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/download`)
      if (!response.ok) throw new Error('Download failed')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `Report_${reportId}.txt`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Download error:', error)
      alert('Failed to download report')
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-6xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Report History</h1>
        <p className="text-muted-foreground mt-1">View and download patient radiology reports</p>
      </div>

      {/* Search */}
      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name or ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10 border-border"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Reports</CardTitle>
          <CardDescription>Total: {filteredReports.length}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Patient</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Scan Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Radiologist</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Status</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map(report => (
                  <tr key={report.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 text-sm text-foreground">{report.patientName}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{report.patientId}</td>
                    <td className="py-3 px-4 text-sm text-foreground uppercase">{report.scanType}</td>
                    <td className="py-3 px-4 text-sm text-foreground">{report.date}</td>
                    <td className="py-3 px-4 text-sm text-foreground">{report.radiologist}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        report.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : report.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 h-8"
                          onClick={() => handleViewReport(report)}
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 h-8"
                          onClick={() => handleDownloadReport(report.id)}
                        >
                          <Download className="w-3 h-3" />
                          Download
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredReports.length === 0 && (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No reports found</p>
            </div>
          )}
        </CardContent>
      </Card>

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
