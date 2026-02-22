'use client'

import { useState, useEffect } from 'react'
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

interface Report {
  id: string
  scanId: string
  findings: string
  impression: string
  recommendations: string
  radiologistName: string
  createdAt: string
  scan: {
    patientName: string
    patientId: string
    scanType: string
  }
}

export default function ReportsHistoryPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterModality, setFilterModality] = useState('all')
  const [filterDate, setFilterDate] = useState('all')
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReports()
    
    // Auto-refresh when window gains focus
    const handleFocus = () => {
      fetchReports()
    }
    
    window.addEventListener('focus', handleFocus)
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchReports()
    }, 30000)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
      clearInterval(interval)
    }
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
            ...scan.report,
            scan: {
              patientName: scan.patientName,
              patientId: scan.patientId,
              scanType: scan.scanType
            }
          }))
        setReports(reportsData)
      }
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredReports = reports.filter(report => {
    const matchesSearch =
      report.scan.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.scan.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.radiologistName.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesModality = filterModality === 'all' || report.scan.scanType === filterModality

    let matchesDate = true
    if (filterDate === 'today') {
      const today = new Date().toDateString()
      const reportDate = new Date(report.createdAt).toDateString()
      matchesDate = today === reportDate
    } else if (filterDate === 'week') {
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      matchesDate = new Date(report.createdAt) >= weekAgo
    }

    return matchesSearch && matchesModality && matchesDate
  })

  const getModalityOptions = () => {
    const modalities = new Set(reports.map(r => r.scan.scanType))
    return Array.from(modalities)
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports History</h1>
          <p className="text-muted-foreground mt-1">View all completed radiology reports</p>
        </div>
        <Button onClick={fetchReports} variant="outline" disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">{loading ? '-' : reports.length}</p>
            <p className="text-xs text-muted-foreground">Completed reports</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {loading ? '-' : reports.filter(r => {
                const reportDate = new Date(r.createdAt)
                const now = new Date()
                return reportDate.getMonth() === now.getMonth() && reportDate.getFullYear() === now.getFullYear()
              }).length}
            </p>
            <p className="text-xs text-muted-foreground">Reports this month</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {loading ? '-' : reports.filter(r => {
                const reportDate = new Date(r.createdAt)
                const weekAgo = new Date()
                weekAgo.setDate(weekAgo.getDate() - 7)
                return reportDate >= weekAgo
              }).length}
            </p>
            <p className="text-xs text-muted-foreground">Reports this week</p>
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
            {loading ? 'Loading...' : `Showing ${filteredReports.length} of ${reports.length} reports`}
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
                          <p className="text-foreground font-medium">{report.scan.patientName}</p>
                          <p className="text-xs text-muted-foreground">{report.scan.patientId}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground">{report.scan.scanType}</TableCell>
                      <TableCell className="text-foreground">{report.radiologistName}</TableCell>
                      <TableCell className="text-foreground">{new Date(report.createdAt).toLocaleDateString()}</TableCell>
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
                  <p className="text-sm text-foreground font-medium">{filteredReports[0].scan.patientName}</p>
                  <p className="text-xs text-muted-foreground">ID: {filteredReports[0].scan.patientId}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">EXAMINATION</p>
                  <p className="text-sm text-foreground font-medium">{filteredReports[0].scan.scanType}</p>
                  <p className="text-xs text-muted-foreground">Date: {new Date(filteredReports[0].createdAt).toLocaleDateString()}</p>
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
                <p className="text-sm text-foreground">{filteredReports[0].radiologistName}</p>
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
