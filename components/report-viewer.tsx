'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Download, Printer, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
}

interface ReportViewerProps {
  report: Report
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ReportViewer({ report, open, onOpenChange }: ReportViewerProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  // Debug: Log report data when component mounts or report changes
  React.useEffect(() => {
    if (open && report) {
      console.log('ReportViewer opened with report:', {
        id: report.id,
        hasId: !!report.id,
        idType: typeof report.id,
        patientName: report.patientName,
        patientId: report.patientId
      })
    }
  }, [open, report])

  const handleDownloadPDF = async () => {
    setIsDownloading(true)
    setDownloadError('')
    
    try {
      console.log('=== Starting PDF Generation (Report Viewer) ===')
      console.log('Report:', report)
      console.log('jsPDF available?', typeof jsPDF)
      
      // Create PDF document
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
      
      const errorMsg = error instanceof Error ? error.message : 'Failed to generate PDF'
      setDownloadError(errorMsg)
      alert(`Download failed: ${errorMsg}`)
    } finally {
      setIsDownloading(false)
    }
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Medical Report - ${report.patientName}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            h1 {
              text-align: center;
              color: #1f2937;
              border-bottom: 2px solid #3b82f6;
              padding-bottom: 10px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              margin: 30px 0;
              padding: 20px;
              background: #f9fafb;
              border-radius: 8px;
            }
            .info-item {
              margin-bottom: 10px;
            }
            .label {
              font-weight: bold;
              color: #6b7280;
              font-size: 12px;
              text-transform: uppercase;
            }
            .value {
              font-size: 14px;
              color: #1f2937;
              margin-top: 4px;
            }
            .section {
              margin: 30px 0;
            }
            .section-title {
              font-weight: bold;
              color: #1f2937;
              font-size: 16px;
              margin-bottom: 10px;
              border-bottom: 1px solid #e5e7eb;
              padding-bottom: 5px;
            }
            .section-content {
              font-size: 14px;
              line-height: 1.6;
              color: #374151;
              white-space: pre-wrap;
            }
            .impression-box {
              background: #eff6ff;
              border-left: 4px solid #3b82f6;
              padding: 15px;
              margin: 10px 0;
            }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>
          <h1>RADIOLOGY REPORT</h1>
          
          <div class="info-grid">
            <div class="info-item">
              <div class="label">Patient Name</div>
              <div class="value">${report.patientName}</div>
            </div>
            <div class="info-item">
              <div class="label">Patient ID</div>
              <div class="value">${report.patientId}</div>
            </div>
            <div class="info-item">
              <div class="label">Scan Type</div>
              <div class="value">${report.scanType.toUpperCase()}</div>
            </div>
            <div class="info-item">
              <div class="label">Report Date</div>
              <div class="value">${report.date}</div>
            </div>
            <div class="info-item">
              <div class="label">Radiologist</div>
              <div class="value">${report.radiologist}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">FINDINGS</div>
            <div class="section-content">${report.findings}</div>
          </div>

          <div class="section">
            <div class="section-title">IMPRESSION</div>
            <div class="impression-box">
              <div class="section-content">${report.impression}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">RECOMMENDATIONS</div>
            <div class="section-content">${report.recommendations}</div>
          </div>

          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280;">
            Report generated on ${new Date().toLocaleString()}
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl">Medical Report</DialogTitle>
              <DialogDescription>
                {report.patientName} - {report.patientId}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="gap-2"
              >
                <Printer className="w-4 h-4" />
                Print
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                {isDownloading ? 'Downloading...' : 'Download'}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Error Alert */}
          {downloadError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{downloadError}</AlertDescription>
            </Alert>
          )}

          {/* Patient Information */}
          <Card className="bg-muted/30">
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Patient Name</p>
                  <p className="text-sm font-medium text-foreground mt-1">{report.patientName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Patient ID</p>
                  <p className="text-sm font-medium text-foreground mt-1">{report.patientId}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Scan Type</p>
                  <p className="text-sm font-medium text-foreground mt-1">{report.scanType.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Report Date</p>
                  <p className="text-sm font-medium text-foreground mt-1">{report.date}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Radiologist</p>
                  <p className="text-sm font-medium text-foreground mt-1">{report.radiologist}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Findings */}
          <div>
            <h3 className="font-semibold text-base text-foreground mb-3 border-b pb-2">Findings</h3>
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
              {report.findings}
            </p>
          </div>

          {/* Impression */}
          <div>
            <h3 className="font-semibold text-base text-foreground mb-3 border-b pb-2">Impression</h3>
            <Alert className="bg-blue-50 border-blue-200">
              <AlertDescription className="text-sm text-foreground leading-relaxed">
                {report.impression}
              </AlertDescription>
            </Alert>
          </div>

          {/* Recommendations */}
          <div>
            <h3 className="font-semibold text-base text-foreground mb-3 border-b pb-2">Recommendations</h3>
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
              {report.recommendations}
            </p>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t text-xs text-muted-foreground">
            Report generated on {new Date().toLocaleString()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}