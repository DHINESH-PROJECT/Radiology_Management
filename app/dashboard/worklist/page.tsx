'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertCircle, Download, FileText, Search, Filter, Eye } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Link from 'next/link'
import { DicomViewer } from '@/components/dicom-viewer'

interface Scan {
  id: string
  patientName: string
  patientId: string
  scanType: string
  bodyPart: string
  status: string
  priority: string
  studyDate: string
}

export default function WorklistPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedScan, setSelectedScan] = useState<any>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [scans, setScans] = useState<Scan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchScans()
    
    // Auto-refresh when window gains focus
    const handleFocus = () => {
      fetchScans()
    }
    
    // Listen for scan upload events from upload page
    const handleScanUploaded = () => {
      fetchScans()
    }
    
    window.addEventListener('focus', handleFocus)
    window.addEventListener('scanUploaded', handleScanUploaded)
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchScans()
    }, 30000)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('scanUploaded', handleScanUploaded)
      clearInterval(interval)
    }
  }, [])

  const fetchScans = async () => {
    try {
      const response = await fetch('/api/scans')
      if (response.ok) {
        const data = await response.json()
        setScans(data.scans || [])
      }
    } catch (error) {
      console.error('Error fetching scans:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewDicom = (scan: any) => {
    setSelectedScan(scan)
    setIsViewerOpen(true)
  }

  const filteredScans = scans.filter(scan => {
    const matchesSearch =
      scan.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scan.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scan.id.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesPriority = filterPriority === 'all' || scan.priority === filterPriority
    const matchesStatus = filterStatus === 'all' || scan.status === filterStatus

    return matchesSearch && matchesPriority && matchesStatus
  })

  const getPriorityColor = (priority: string) => {
    if (priority === 'URGENT') return 'bg-destructive text-destructive-foreground'
    return 'bg-muted text-foreground'
  }

  const getStatusColor = (status: string) => {
    if (status === 'REPORTED') return 'bg-accent/10 text-accent border-accent/20'
    if (status === 'COMPLETED') return 'bg-primary/10 text-primary border-primary/20'
    if (status === 'PROCESSING') return 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20'
    return 'bg-muted text-muted-foreground'
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Radiology Worklist</h1>
          <p className="text-muted-foreground mt-1">Review and manage pending scans</p>
        </div>
        <Button onClick={fetchScans} variant="outline" disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Filters & Search */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Filter & Search</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Search Bar */}
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name, ID, or scan ID..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 border-border"
              />
            </div>

            {/* Priority Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Priority</label>
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="Critical">Critical Only</SelectItem>
                  <SelectItem value="Normal">Normal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Status</label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="AI Analyzed">AI Analyzed</SelectItem>
                  <SelectItem value="Ready for Review">Ready for Review</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            {loading ? 'Loading...' : `Showing ${filteredScans.length} of ${scans.length} scans`}
          </div>
        </CardContent>
      </Card>

      {/* Worklist Table */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-destructive" />
            Pending Scans ({filteredScans.length})
          </CardTitle>
          <CardDescription>Critical scans appear at the top</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border">
                  <TableHead className="text-foreground">Scan ID</TableHead>
                  <TableHead className="text-foreground">Patient Name</TableHead>
                  <TableHead className="text-foreground">Scan Type</TableHead>
                  <TableHead className="text-foreground">Body Part</TableHead>
                  <TableHead className="text-foreground">Priority</TableHead>
                  <TableHead className="text-foreground">Status</TableHead>
                  <TableHead className="text-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Loading scans...
                    </TableCell>
                  </TableRow>
                ) : filteredScans.length > 0 ? (
                  filteredScans.map(scan => (
                    <TableRow key={scan.id} className="border-border hover:bg-muted/50">
                      <TableCell className="font-medium text-foreground">{scan.id}</TableCell>
                      <TableCell>
                        <div>
                          <p className="text-foreground font-medium">{scan.patientName}</p>
                          <p className="text-xs text-muted-foreground">{scan.patientId}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground">{scan.scanType}</TableCell>
                      <TableCell className="text-foreground">{scan.bodyPart}</TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(scan.priority)}>
                          {scan.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${getStatusColor(scan.status)} border`}>
                          {scan.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            className="h-8 gap-1 bg-accent hover:bg-accent/90 text-accent-foreground"
                            onClick={() => handleViewDicom(scan)}
                            title="View DICOM"
                          >
                            <Eye className="w-4 h-4" />
                            <span className="hidden sm:inline">View</span>
                          </Button>
                          <Link href={`/dashboard/report/create?scanId=${scan.id}`}>
                            <Button
                              size="sm"
                              className="h-8 gap-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                            >
                              <FileText className="w-4 h-4" />
                              <span className="hidden sm:inline">Report</span>
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {scans.length === 0 ? 'No scans found. Upload scans to get started.' : 'No scans match your filters'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* DICOM Viewer - Full Page */}
      {selectedScan && isViewerOpen && (
        <div className="fixed inset-0 bg-background z-50 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between bg-background shadow-sm">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Eye className="w-5 h-5" />
                DICOM Viewer - {selectedScan.patientName}
              </h2>
              <p className="text-sm text-muted-foreground">
                Scan ID: {selectedScan.id} • Type: {selectedScan.scanType} • Body Part: {selectedScan.bodyPart} • Status: {selectedScan.status}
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

      {/* Info Card */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-primary" />
            Workflow Instructions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-foreground">
          <p>
            • <strong>View DICOM:</strong> Opens the DICOM viewer in your browser for immediate review
          </p>
          <p>
            • <strong>Report:</strong> Click to document your findings and finalize the clinical report
          </p>
          <p>
            • <strong>Priority Scans:</strong> URGENT priority scans require immediate attention
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
