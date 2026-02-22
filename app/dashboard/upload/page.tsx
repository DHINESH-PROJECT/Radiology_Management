'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Upload, AlertCircle, CheckCircle2, Loader2, FileX, Eye, ArrowLeft } from 'lucide-react'
import { DicomViewer } from '@/components/dicom-viewer'

interface UploadedFile {
  id: string
  name: string
  size: string
  status: 'uploading' | 'success' | 'error'
  timestamp?: string
  file?: File
}

export default function UploadScanPage() {
  const router = useRouter()
  const [patientId, setPatientId] = useState('')
  const [patientName, setPatientName] = useState('')
  const [scanType, setScanType] = useState('xray')
  const [bodyPart, setBodyPart] = useState('')
  const [priority, setPriority] = useState('NORMAL')
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploadedScanId, setUploadedScanId] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)

  const handleViewFile = (file: UploadedFile) => {
    setSelectedFile(file)
    setIsViewerOpen(true)
  }

  const handleCloseViewer = () => {
    setIsViewerOpen(false)
    setSelectedFile(null)
  }

  const validateFile = (file: File): boolean => {
    // Only accept DICOM files (typically .dcm extension)
    const validExtensions = ['.dcm', '.dicom']
    const fileName = file.name.toLowerCase()
    const isValidExtension = validExtensions.some(ext => fileName.endsWith(ext))
    
    if (!isValidExtension) {
      setError('Only DICOM files (.dcm, .dicom) are supported')
      return false
    }
    return true
  }

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    setError('')

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const newFiles = Array.from(e.dataTransfer.files)
      handleFiles(newFiles)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('')
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      handleFiles(newFiles)
    }
  }

  const handleFiles = (selectedFiles: File[]) => {
    const validFiles = selectedFiles.filter(file => validateFile(file))

    if (validFiles.length === 0) return

    validFiles.forEach(file => {
      const newFile: UploadedFile = {
        id: Math.random().toString(36),
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        status: 'uploading',
        file: file,
      }
      setFiles(prev => [...prev, newFile])

      // Simulate file upload
      setTimeout(() => {
        setFiles(prev =>
          prev.map(f =>
            f.id === newFile.id
              ? {
                  ...f,
                  status: 'success',
                  timestamp: new Date().toLocaleTimeString(),
                }
              : f
          )
        )
      }, 1500)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!patientId || !patientName || !bodyPart) {
      setError('Please fill in all required fields')
      return
    }

    if (files.length === 0) {
      setError('Please upload at least one DICOM file')
      return
    }

    if (files.some(f => f.status !== 'success')) {
      setError('Please wait for all files to upload successfully')
      return
    }

    setIsUploading(true)

    try {
      const token = localStorage.getItem('authToken')
      if (!token) {
        setError('You must be logged in to upload scans')
        return
      }

      const formData = new FormData()
      formData.append('patientId', patientId)
      formData.append('patientName', patientName)
      formData.append('scanType', scanType.toUpperCase())
      formData.append('bodyPart', bodyPart)
      formData.append('priority', priority)

      // Append all actual file objects
      files.forEach(fileObj => {
        if (fileObj.file) {
          formData.append('files', fileObj.file)
        }
      })

      const response = await fetch('/api/scans/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Upload failed')
      }

      setSuccess(`Uploaded ${data.fileCount} file(s) for ${patientName}. Scan is now ${data.status}.`)
      setUploadedScanId(data.scanId)
      
      // Dispatch custom event to notify dashboard of new scan
      window.dispatchEvent(new CustomEvent('scanUploaded', { 
        detail: { scanId: data.scanId, fileCount: data.fileCount } 
      }))
      
      // Reset form
      setPatientId('')
      setPatientName('')
      setScanType('xray')
      setBodyPart('')
      setPriority('NORMAL')
      setFiles([])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  if (isViewerOpen && selectedFile?.file) {
    return (
      <div className="min-h-screen w-full p-4 md:p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              DICOM Viewer
            </h1>
            <p className="text-muted-foreground mt-1">
              {selectedFile.name} • {patientName || 'Unknown'} • {scanType.toUpperCase()}
            </p>
          </div>
          <Button variant="outline" onClick={handleCloseViewer} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Upload
          </Button>
        </div>

        <DicomViewer
          file={selectedFile.file}
          patientName={patientName || 'Unknown'}
          scanId={selectedFile.id}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Upload Scan</h1>
        <p className="text-muted-foreground mt-1">Add new radiology scans to the system</p>
      </div>

      {/* Upload Form */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Scan Upload Form</CardTitle>
          <CardDescription>Complete all fields and upload DICOM files</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Alerts */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <div className="flex flex-col gap-3">
                  <AlertDescription className="text-success">{success}</AlertDescription>
                  {uploadedScanId && (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => router.push('/dashboard')}
                        variant="default"
                      >
                        Back to Dashboard
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => router.push('/dashboard/scans')}
                        variant="outline"
                      >
                        View All Scans
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => router.push('/dashboard/worklist')}
                        variant="outline"
                      >
                        View Worklist
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          setSuccess('')
                          setUploadedScanId(null)
                        }}
                        variant="ghost"
                      >
                        Upload Another
                      </Button>
                    </div>
                  )}
                </div>
              </Alert>
            )}

            {/* Patient Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Patient Information</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="patientId" className="text-sm font-medium text-foreground">
                    Patient ID
                  </label>
                  <Input
                    id="patientId"
                    placeholder="e.g., P12345"
                    value={patientId}
                    onChange={e => setPatientId(e.target.value)}
                    className="border-border"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="patientName" className="text-sm font-medium text-foreground">
                    Patient Name
                  </label>
                  <Input
                    id="patientName"
                    placeholder="Full name"
                    value={patientName}
                    onChange={e => setPatientName(e.target.value)}
                    className="border-border"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="scanType" className="text-sm font-medium text-foreground">
                  Scan Type
                </label>
                <Select value={scanType} onValueChange={setScanType}>
                  <SelectTrigger className="border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="xray">X-ray</SelectItem>
                    <SelectItem value="mri">MRI</SelectItem>
                    <SelectItem value="ct">CT Scan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="bodyPart" className="text-sm font-medium text-foreground">
                    Body Part <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="bodyPart"
                    placeholder="e.g., Chest, Head, Abdomen"
                    value={bodyPart}
                    onChange={e => setBodyPart(e.target.value)}
                    className="border-border"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="priority" className="text-sm font-medium text-foreground">
                    Priority
                  </label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger className="border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ROUTINE">Routine</SelectItem>
                      <SelectItem value="NORMAL">Normal</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* File Upload */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Upload Files</h3>

              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 cursor-pointer ${
                  dragActive
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-muted/30 hover:border-primary/50'
                }`}
              >
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  onChange={handleChange}
                  accept=".dcm,.dicom"
                  className="hidden"
                />

                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">
                    Drag and drop DICOM files here, or click to select
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Only .dcm and .dicom files are supported
                  </p>
                </label>
              </div>
            </div>

            {/* Uploaded Files */}
            {files.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-foreground">Uploaded Files ({files.length})</h3>
                <div className="space-y-2">
                  {files.map(file => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {file.status === 'uploading' && (
                          <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                        )}
                        {file.status === 'success' && (
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                        )}
                        {file.status === 'error' && (
                          <FileX className="w-4 h-4 text-destructive shrink-0" />
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">
                            {file.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{file.size}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <div className="text-xs text-muted-foreground">
                          {file.status === 'uploading' && 'Uploading...'}
                          {file.status === 'success' && file.timestamp}
                          {file.status === 'error' && 'Failed'}
                        </div>
                        
                        {file.status === 'success' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 gap-1"
                            onClick={() => handleViewFile(file)}
                          >
                            <Eye className="w-3 h-3" />
                            View
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-4">
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={isUploading || files.length === 0}
              >
                {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isUploading ? 'Processing...' : 'Upload Scans'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-primary" />
            Upload Guidelines
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-foreground">
          <p>• Only DICOM files (.dcm, .dicom) are accepted</p>
          <p>• Multiple files can be uploaded at once</p>
          <p>• Patient ID and name are required for tracking</p>
          <p>• AI analysis begins automatically after upload</p>
          <p>• View uploaded files before submission using the View button</p>
          <p>• Track progress in the Worklist section</p>
        </CardContent>
      </Card>

    </div>
  )
}
