'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Download, Search, FileText, Eye, Filter } from 'lucide-react'

// Mock data - Reports completed
const mockReports = [
  {
    id: 'REPORT001',
    scanId: 'SCAN001',
    patientName: 'John Anderson',
    patientId: 'P12345',
    modality: 'CT Scan',
    findings: 'Bilateral lung infiltrates consistent with pneumonia',
    status: 'Finalized',
    completedDate: '2024-01-24',
    radiologist: 'Dr. Sarah Smith',
  },
  {
    id: 'REPORT002',
    scanId: 'SCAN002',
    patientName: 'Emma Davis',
    patientId: 'P12346',
    modality: 'MRI Brain',
    findings: 'No acute intracranial abnormality',
    status: 'Finalized',
    completedDate: '2024-01-24',
    radiologist: 'Dr. Michael Chen',
  },
  {
    id: 'REPORT003',
    scanId: 'SCAN003',
    patientName: 'Robert Wilson',
    patientId: 'P12347',
    modality: 'X-ray Chest',
    findings: 'Normal chest radiograph',
    status: 'Finalized',
    completedDate: '2024-01-23',
    radiologist: 'Dr. Sarah Smith',
  },
  {
    id: 'REPORT004',
    scanId: 'SCAN004',
    patientName: 'Jessica Martinez',
    patientId: 'P12348',
    modality: 'CT Abdomen',
    findings: 'Small left renal cyst, otherwise unremarkable',
    status: 'Finalized',
    completedDate: '2024-01-23',
    radiologist: 'Dr. Lisa Johnson',
  },
  {
    id: 'REPORT005',
    scanId: 'SCAN005',
    patientName: 'James Taylor',
    patientId: 'P12349',
    modality: 'MRI Spine',
    findings: 'Degenerative disc disease L4-L5 with mild stenosis',
    status: 'Finalized',
    completedDate: '2024-01-22',
    radiologist: 'Dr. Michael Chen',
  },
  {
    id: 'REPORT006',
    scanId: 'SCAN006',
    patientName: 'Patricia Brown',
    patientId: 'P12350',
    modality: 'X-ray Hand',
    findings: 'Displaced fracture of 2nd metacarpal',
    status: 'Finalized',
    completedDate: '2024-01-22',
    radiologist: 'Dr. Sarah Smith',
  },
]

export default function ReportsHistoryPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterModality, setFilterModality] = useState('all')
  const [filterDate, setFilterDate] = useState('all')

  const filteredReports = mockReports.filter(report => {
    const matchesSearch =
      report.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.radiologist.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesModality = filterModality === 'all' || report.modality === filterModality

    let matchesDate = true
    if (filterDate === 'today') {
      matchesDate = report.completedDate === '2024-01-24'
    } else if (filterDate === 'week') {
      // Simple date filtering for demo
      matchesDate = true
    }

    return matchesSearch && matchesModality && matchesDate
  })

  const getModalityOptions = () => {
    const modalities = new Set(mockReports.map(r => r.modality))
    return Array.from(modalities)
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reports History</h1>
        <p className="text-muted-foreground mt-1">View completed radiology reports</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">{mockReports.length}</p>
            <p className="text-xs text-muted-foreground">Completed reports</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">127</p>
            <p className="text-xs text-muted-foreground">Scans processed</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Turnaround</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">2.4 hrs</p>
            <p className="text-xs text-muted-foreground">Per scan</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Search */}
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
                placeholder="Search by patient name, ID, or radiologist..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 border-border"
              />
            </div>

            {/* Modality Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Modality</label>
              <Select value={filterModality} onValueChange={setFilterModality}>
                <SelectTrigger className="border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Modalities</SelectItem>
                  {getModalityOptions().map(modality => (
                    <SelectItem key={modality} value={modality}>
                      {modality}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Period</label>
              <Select value={filterDate} onValueChange={setFilterDate}>
                <SelectTrigger className="border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            Showing {filteredReports.length} of {mockReports.length} reports
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Completed Reports ({filteredReports.length})
          </CardTitle>
          <CardDescription>Read-only access to finalized reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border">
                  <TableHead className="text-foreground">Report ID</TableHead>
                  <TableHead className="text-foreground">Patient</TableHead>
                  <TableHead className="text-foreground">Modality</TableHead>
                  <TableHead className="text-foreground">Radiologist</TableHead>
                  <TableHead className="text-foreground">Date</TableHead>
                  <TableHead className="text-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.length > 0 ? (
                  filteredReports.map(report => (
                    <TableRow key={report.id} className="border-border hover:bg-muted/50">
                      <TableCell className="font-medium text-foreground">{report.id}</TableCell>
                      <TableCell>
                        <div>
                          <p className="text-foreground font-medium">{report.patientName}</p>
                          <p className="text-xs text-muted-foreground">{report.patientId}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground">{report.modality}</TableCell>
                      <TableCell className="text-foreground">{report.radiologist}</TableCell>
                      <TableCell className="text-foreground">{report.completedDate}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1 border-border text-foreground hover:bg-muted bg-transparent"
                          >
                            <Eye className="w-4 h-4" />
                            <span className="hidden sm:inline">View</span>
                          </Button>
                          <Button
                            size="sm"
                            className="h-8 gap-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                          >
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline">PDF</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No reports match your filters
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Sample Report Detail */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Sample Report Preview</CardTitle>
          <CardDescription>Full report details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {filteredReports.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">PATIENT INFO</p>
                  <p className="text-sm text-foreground font-medium">{filteredReports[0].patientName}</p>
                  <p className="text-xs text-muted-foreground">ID: {filteredReports[0].patientId}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">EXAMINATION</p>
                  <p className="text-sm text-foreground font-medium">{filteredReports[0].modality}</p>
                  <p className="text-xs text-muted-foreground">Date: {filteredReports[0].completedDate}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground font-medium mb-2">FINDINGS</p>
                <p className="text-sm text-foreground leading-relaxed">
                  {filteredReports[0].findings}
                </p>
              </div>

              <div className="bg-muted rounded-lg p-3">
                <p className="text-xs text-muted-foreground font-medium mb-2">RADIOLOGIST</p>
                <p className="text-sm text-foreground">{filteredReports[0].radiologist}</p>
              </div>

              <Button variant="outline" className="w-full border-border text-foreground hover:bg-muted gap-2 bg-transparent">
                <Download className="w-4 h-4" />
                Download Full Report as PDF
              </Button>
            </>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Select a report from the table to view details
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
