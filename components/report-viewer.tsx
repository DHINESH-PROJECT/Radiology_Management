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

  const handleDownloadPDF = async () => {
    setIsDownloading(true)
    setDownloadError('')
    
    try {
      console.log('Downloading report:', report.id)
      
      const response = await fetch(`/api/reports/${report.id}/download`, {
        method: 'GET',
      })

      console.log('Response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const blob = await response.blob()
      console.log('Blob size:', blob.size)
      
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `Report_${report.patientName.replace(/\s+/g, '_')}_${report.date}.txt`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      console.log('Download completed successfully')
    } catch (error) {
      console.error('Download error:', error)
      setDownloadError(error instanceof Error ? error.message : 'Failed to download report')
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