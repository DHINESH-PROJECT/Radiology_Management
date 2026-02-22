'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Download, Eye, Search, FileText } from 'lucide-react'
import { ReportViewer } from '@/components/report-viewer'
import jsPDF from 'jspdf'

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

  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      const response = await fetch('/api/scans')
      if (response.ok) {
        const data = await response.json()
        const scans = data.scans || []
        const reportsData = scans
          .filter((scan: any) => scan.report)
          .map((scan: any) => ({
            id: scan.report.id,
            patientName: scan.patientName,
            patientId: scan.patientId,
            scanType: scan.scanType,
            date: new Date(scan.studyDate).toLocaleDateString(),
            findings: scan.report.findings,
            impression: scan.report.impression,
            recommendations: scan.report.recommendations,
            radiologist: scan.report.radiologistName,
            status: 'completed' as const
          }))
        setReports(reportsData)
      }
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredReports = reports.filter(report =>
    report.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    report.patientId.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleViewReport = (report: Report) => {
    console.log('=== handleViewReport (report history) ===')
    console.log('Report:', report)
    console.log('Report ID:', report.id)
    console.log('Report ID type:', typeof report.id)
    
    setSelectedReport(report)
    setIsViewerOpen(true)
  }

  const handleDownloadReport = async (report: Report) => {
    try {
      console.log('=== Starting PDF Generation (Report History) ===')
      console.log('Report:', report)
      console.log('jsPDF available?', typeof jsPDF)
      
      // Create PDF document with simpler approach
      const doc = new jsPDF()
      console.log('PDF doc created')

      // Set up dimensions
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      const margin = 20
      const contentWidth = pageWidth - (margin * 2)
      let yPos = margin

      // Helper to check if we need a new page
      const checkNewPage = (neededSpace: number = 10) => {
        if (yPos + neededSpace > pageHeight - margin) {
          doc.addPage()
          yPos = margin
        }
      }

      // Title
      doc.setFillColor(59, 130, 246)
      doc.rect(0, 0, pageWidth, 30, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(24)
      doc.setFont('helvetica', 'bold')
      doc.text('RADIOLOGY REPORT', pageWidth / 2, 20, { align: 'center' })
      
      yPos = 40
      doc.setTextColor(0, 0, 0)

      // Patient Information
      doc.setFillColor(249, 250, 251)
      doc.rect(margin, yPos, contentWidth, 50, 'F')
      doc.setDrawColor(229, 231, 235)
      doc.rect(margin, yPos, contentWidth, 50, 'S')
      
      yPos += 10
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(107, 114, 128)
      doc.text('PATIENT NAME:', margin + 5, yPos)
      doc.text('PATIENT ID:', pageWidth / 2 + 5, yPos)
      
      yPos += 5
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)
      doc.text(report.patientName, margin + 5, yPos)
      doc.text(report.patientId, pageWidth / 2 + 5, yPos)
      
      yPos += 10
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(107, 114, 128)
      doc.text('SCAN TYPE:', margin + 5, yPos)
      doc.text('DATE:', pageWidth / 2 + 5, yPos)
      
      yPos += 5
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)
      doc.text(report.scanType.toUpperCase(), margin + 5, yPos)
      doc.text(report.date, pageWidth / 2 + 5, yPos)
      
      yPos += 10
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(107, 114, 128)
      doc.text('RADIOLOGIST:', margin + 5, yPos)
      
      yPos += 5
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)
      doc.text(report.radiologist, margin + 5, yPos)
      
      yPos += 15

      // Findings
      checkNewPage(20)
      doc.setDrawColor(229, 231, 235)
      doc.line(margin, yPos, pageWidth - margin, yPos)
      yPos += 8
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('FINDINGS', margin, yPos)
      yPos += 8
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      
      const findingsText = report.findings || 'No findings recorded.'
      const findingsLines = doc.splitTextToSize(findingsText, contentWidth)
      findingsLines.forEach((line: string) => {
        checkNewPage()
        doc.text(line, margin, yPos)
        yPos += 5
      })
      yPos += 8

      // Impression
      checkNewPage(20)
      doc.line(margin, yPos, pageWidth - margin, yPos)
      yPos += 8
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('IMPRESSION', margin, yPos)
      yPos += 8
      
      doc.setFillColor(239, 246, 255)
      doc.setDrawColor(191, 219, 254)
      const impressionText = report.impression || 'No impression recorded.'
      const impressionLines = doc.splitTextToSize(impressionText, contentWidth - 10)
      const boxHeight = impressionLines.length * 5 + 6
      doc.rect(margin, yPos - 3, contentWidth, boxHeight, 'FD')
      
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      impressionLines.forEach((line: string) => {
        checkNewPage()
        doc.text(line, margin + 5, yPos)
        yPos += 5
      })
      yPos += 10

      // Recommendations
      checkNewPage(20)
      doc.setDrawColor(229, 231, 235)
      doc.line(margin, yPos, pageWidth - margin, yPos)
      yPos += 8
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('RECOMMENDATIONS', margin, yPos)
      yPos += 8
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      
      const recsText = report.recommendations || 'No recommendations recorded.'
      const recsLines = doc.splitTextToSize(recsText, contentWidth)
      recsLines.forEach((line: string) => {
        checkNewPage()
        doc.text(line, margin, yPos)
        yPos += 5
      })

      // Footer
      doc.setDrawColor(229, 231, 235)
      doc.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20)
      doc.setFontSize(8)
      doc.setTextColor(107, 114, 128)
      const footerText = `Report generated on ${new Date().toLocaleString()}`
      doc.text(footerText, pageWidth / 2, pageHeight - 12, { align: 'center' })

      // Save the PDF
      const filename = `Report_${report.patientName.replace(/\s+/g, '_')}_${report.patientId}.pdf`
      console.log('Saving PDF as:', filename)
      doc.save(filename)
      
      console.log('=== PDF generated and downloaded successfully ===')
    } catch (error) {
      console.error('=== PDF Generation Error ===')
      console.error('Error type:', error?.constructor?.name)
      console.error('Error message:', error instanceof Error ? error.message : String(error))
      console.error('Full error:', error)
      console.error('Stack:', error instanceof Error ? error.stack : 'No stack trace')
      alert(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`)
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
                          onClick={() => handleDownloadReport(report)}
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
