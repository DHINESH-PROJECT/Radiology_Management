'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Activity, Eye, Download, Search, Filter } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DicomViewer } from '@/components/dicom-viewer'
import { ReportViewer } from '@/components/report-viewer'

interface Scan {
  id: string
  patientName: string
  patientId: string
  scanType: 'xray' | 'mri' | 'ct'
  bodyPart: string
  date: string
  time: string
  status: 'completed' | 'pending' | 'processing'
  priority: 'normal' | 'urgent' | 'routine'
  reportId?: string
  findings?: string
  impression?: string
  recommendations?: string
  radiologist?: string
  imageUrl?: string
}

export default function ScansPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'dicom' | 'report'>('report')

  const [scans, setScans] = useState<Scan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchScans()
    
    // Auto-refresh when window gains focus
    const handleFocus = () => {
      fetchScans()
    }
    
    window.addEventListener('focus', handleFocus)
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchScans()
    }, 30000)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
      clearInterval(interval)
    }
  }, [])

  const fetchScans = async () => {
    try {
      const response = await fetch('/api/scans')
      if (response.ok) {
        const data = await response.json()
        const scansArray = data.scans || []
        setScans(scansArray.map((scan: any) => ({
          ...scan,
          date: new Date(scan.studyDate).toLocaleDateString(),
          time: new Date(scan.studyDate).toLocaleTimeString(),
          status: scan.status.toLowerCase(),
          priority: scan.priority.toLowerCase(),
          reportId: scan.report?.id,
          findings: scan.report?.findings,
          impression: scan.report?.impression,
          recommendations: scan.report?.recommendations,
          radiologist: scan.report?.radiologistName
        })))
      }
    } catch (error) {
      console.error('Error fetching scans:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredScans = scans.filter(scan => {
    const matchesSearch =
      scan.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scan.patientId.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === 'all' || scan.status === filterStatus
    const matchesType = filterType === 'all' || scan.scanType === filterType
    return matchesSearch && matchesStatus && matchesType
  })

  const handleViewScan = (scan: Scan, mode: 'dicom' | 'report' = 'report') => {
    console.log('=== handleViewScan (scans page) ===')
    console.log('Mode:', mode)
    console.log('Scan:', scan)
    console.log('Report ID:', scan.reportId)
    console.log('Has findings:', !!scan.findings)
    
    setSelectedScan(scan)
    setViewMode(mode)
    setIsViewerOpen(true)
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">All Scans</h1>
          <p className="text-muted-foreground mt-1">Browse and manage radiology scans</p>
        </div>
        <Button onClick={fetchScans} variant="outline" disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name or ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10 border-border"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-45">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-45">
                <SelectValue placeholder="Scan Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="xray">X-Ray</SelectItem>
                <SelectItem value="mri">MRI</SelectItem>
                <SelectItem value="ct">CT Scan</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Scans Table */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Scans</CardTitle>
              <CardDescription>Total: {filteredScans.length}</CardDescription>
            </div>
            <Filter className="w-5 h-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Patient</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Body Part</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Priority</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredScans.map(scan => (
                  <tr key={scan.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 text-sm text-foreground font-medium">
                      {scan.patientName}
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{scan.patientId}</td>
                    <td className="py-3 px-4 text-sm text-foreground uppercase">{scan.scanType}</td>
                    <td className="py-3 px-4 text-sm text-foreground">{scan.bodyPart}</td>
                    <td className="py-3 px-4 text-sm text-foreground">
                      {scan.date}
                      <br />
                      <span className="text-xs text-muted-foreground">{scan.time}</span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          scan.status === 'completed'
                            ? 'default'
                            : scan.status === 'processing'
                            ? 'secondary'
                            : 'outline'
                        }
                      >
                        {scan.status.charAt(0).toUpperCase() + scan.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          scan.priority === 'urgent'
                            ? 'destructive'
                            : scan.priority === 'normal'
                            ? 'default'
                            : 'outline'
                        }
                      >
                        {scan.priority.charAt(0).toUpperCase() + scan.priority.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 h-8"
                          onClick={() => handleViewScan(scan, 'report')}
                        >
                          <Eye className="w-3 h-3" />
                          View Report
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 h-8"
                          onClick={() => handleViewScan(scan, 'dicom')}
                        >
                          <Activity className="w-3 h-3" />
                          View Image
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredScans.length === 0 && (
            <div className="text-center py-8">
              <Activity className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No scans found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Viewers */}
      {selectedScan && viewMode === 'report' && selectedScan.findings && selectedScan.reportId && (
        <ReportViewer
          report={{
            id: selectedScan.reportId, // Use the actual report ID
            patientName: selectedScan.patientName,
            patientId: selectedScan.patientId,
            scanType: selectedScan.scanType,
            date: selectedScan.date,
            findings: selectedScan.findings || '',
            impression: selectedScan.impression || '',
            recommendations: selectedScan.recommendations || '',
            radiologist: selectedScan.radiologist || 'Unassigned',
          }}
          open={isViewerOpen}
          onOpenChange={setIsViewerOpen}
        />
      )}

      {/* DICOM Viewer - Full Page */}
      {selectedScan && viewMode === 'dicom' && isViewerOpen && (
        <div className="fixed inset-0 bg-background z-50 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between bg-background shadow-sm">
            <div>
              <h2 className="text-xl font-bold">{selectedScan.patientName} - DICOM Viewer</h2>
              <p className="text-sm text-muted-foreground">
                {selectedScan.scanType.toUpperCase()} • {selectedScan.bodyPart} • {selectedScan.date}
              </p>
            </div>
            <Button variant="outline" onClick={() => setIsViewerOpen(false)}>
              Close Viewer
            </Button>
          </div>
          
          {/* Full-page DICOM Viewer */}
          <div className="flex-1 overflow-auto p-4">
            <DicomViewer
              patientName={selectedScan.patientName}
              scanId={selectedScan.id}
            />
          </div>
        </div>
      )}
    </div>
  )
}