'use client'

import { useState } from 'react'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import Link from 'next/link'
import { DicomViewer } from '@/components/dicom-viewer'

// Mock data - Critical scans first
const mockScans = [
  {
    id: 'SCAN001',
    patientName: 'John Anderson',
    patientId: 'P12345',
    modality: 'CT',
    aiResult: 'Abnormal',
    confidence: '92%',
    priority: 'Critical',
    status: 'Ready for Review',
    uploadDate: '2024-01-24',
    dicomUrl: '#',
  },
  {
    id: 'SCAN002',
    patientName: 'Sarah Johnson',
    patientId: 'P12346',
    modality: 'MRI',
    aiResult: 'Abnormal',
    confidence: '87%',
    priority: 'Critical',
    status: 'Ready for Review',
    uploadDate: '2024-01-24',
    dicomUrl: '#',
  },
  {
    id: 'SCAN003',
    patientName: 'Michael Chen',
    patientId: 'P12347',
    modality: 'X-ray',
    aiResult: 'Normal',
    confidence: '95%',
    priority: 'Normal',
    status: 'Ready for Review',
    uploadDate: '2024-01-23',
    dicomUrl: '#',
  },
  {
    id: 'SCAN004',
    patientName: 'Emma Davis',
    patientId: 'P12348',
    modality: 'CT',
    aiResult: 'Abnormal',
    confidence: '78%',
    priority: 'Normal',
    status: 'AI Analyzed',
    uploadDate: '2024-01-23',
    dicomUrl: '#',
  },
  {
    id: 'SCAN005',
    patientName: 'Robert Wilson',
    patientId: 'P12349',
    modality: 'MRI',
    aiResult: 'Normal',
    confidence: '93%',
    priority: 'Normal',
    status: 'Ready for Review',
    uploadDate: '2024-01-22',
    dicomUrl: '#',
  },
]

export default function WorklistPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedScan, setSelectedScan] = useState<any>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)

  const handleViewDicom = (scan: any) => {
    setSelectedScan(scan)
    setIsViewerOpen(true)
  }

  const filteredScans = mockScans.filter(scan => {
    const matchesSearch =
      scan.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scan.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scan.id.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesPriority = filterPriority === 'all' || scan.priority === filterPriority
    const matchesStatus = filterStatus === 'all' || scan.status === filterStatus

    return matchesSearch && matchesPriority && matchesStatus
  })

  const getPriorityColor = (priority: string) => {
    if (priority === 'Critical') return 'bg-destructive text-destructive-foreground'
    return 'bg-muted text-foreground'
  }

  const getAiResultColor = (result: string) => {
    if (result === 'Abnormal') return 'bg-warning/10 text-warning border-warning/20'
    return 'bg-success/10 text-success border-success/20'
  }

  const getStatusColor = (status: string) => {
    if (status === 'Ready for Review') return 'bg-accent/10 text-accent border-accent/20'
    if (status === 'AI Analyzed') return 'bg-primary/10 text-primary border-primary/20'
    return 'bg-muted text-muted-foreground'
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Radiology Worklist</h1>
        <p className="text-muted-foreground mt-1">Review and manage pending scans</p>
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
            Showing {filteredScans.length} of {mockScans.length} scans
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
                  <TableHead className="text-foreground">Modality</TableHead>
                  <TableHead className="text-foreground">AI Result</TableHead>
                  <TableHead className="text-foreground">Priority</TableHead>
                  <TableHead className="text-foreground">Status</TableHead>
                  <TableHead className="text-foreground">View</TableHead>
                  <TableHead className="text-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredScans.length > 0 ? (
                  filteredScans.map(scan => (
                    <TableRow key={scan.id} className="border-border hover:bg-muted/50">
                      <TableCell className="font-medium text-foreground">{scan.id}</TableCell>
                      <TableCell>
                        <div>
                          <p className="text-foreground font-medium">{scan.patientName}</p>
                          <p className="text-xs text-muted-foreground">{scan.patientId}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground">{scan.modality}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge
                            variant="outline"
                            className={`${getAiResultColor(scan.aiResult)} border`}
                          >
                            {scan.aiResult}
                          </Badge>
                          <p className="text-xs text-muted-foreground">{scan.confidence}</p>
                        </div>
                      </TableCell>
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
                        <Button
                          size="sm"
                          variant="default"
                          className="h-8 gap-1 bg-accent hover:bg-accent/90 text-accent-foreground"
                          onClick={() => handleViewDicom(scan)}
                          title="View DICOM in browser"
                        >
                          <Eye className="w-4 h-4" />
                          <span className="hidden sm:inline">View</span>
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1 border-border text-foreground hover:bg-muted bg-transparent"
                            title="Download DICOM file for RadiAnt viewer"
                          >
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline">DICOM</span>
                          </Button>
                          <Link href="/dashboard/report">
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
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No scans match your filters
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* DICOM Viewer Dialog */}
      <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
        <DialogContent className="max-w-7xl h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              DICOM Viewer - {selectedScan?.patientName}
            </DialogTitle>
            <DialogDescription>
              Scan ID: {selectedScan?.id} | Modality: {selectedScan?.modality} | AI Result: {selectedScan?.aiResult} ({selectedScan?.confidence})
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
            {selectedScan && (
              <DicomViewer
                patientName={selectedScan.patientName}
                scanId={selectedScan.id}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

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
            • <strong>Critical scans</strong> are AI-flagged abnormal findings and appear at the top
          </p>
          <p>
            • <strong>View DICOM:</strong> Opens the DICOM viewer in your browser for immediate review
          </p>
          <p>
            • <strong>Download DICOM:</strong> Downloads the file for viewing in external viewers like RadiAnt
          </p>
          <p>
            • <strong>Report:</strong> Click to document your findings and finalize the clinical report
          </p>
          <p>
            • <strong>AI Confidence:</strong> Percentage trust level of the AI detection - high values indicate
            more reliable findings
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
