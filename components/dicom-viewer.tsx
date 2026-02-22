'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ZoomIn, ZoomOut, RotateCw, Maximize2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

// Dynamic imports for cornerstone libraries (client-side only)
let cornerstone: any = null
let cornerstoneWADOImageLoader: any = null
let dicomParser: any = null
let isConfigured = false

async function initializeCornerstone() {
  if (typeof window === 'undefined') return false
  
  if (!cornerstone) {
    cornerstone = await import('cornerstone-core')
    cornerstoneWADOImageLoader = await import('cornerstone-wado-image-loader')
    dicomParser = await import('dicom-parser')
  }

  if (!isConfigured && cornerstoneWADOImageLoader && dicomParser) {
    cornerstoneWADOImageLoader.external.cornerstone = cornerstone
    cornerstoneWADOImageLoader.external.dicomParser = dicomParser
    cornerstoneWADOImageLoader.configure({
      useWebWorkers: false,
      decodeConfig: {
        convertFloatPixelDataToInt: false,
      },
    })
    isConfigured = true
  }
  
  return true
}

interface DicomViewerProps {
  imageId?: string
  file?: File
  patientName?: string
  scanId?: string
}

export function DicomViewer({ imageId, file, patientName, scanId }: DicomViewerProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewport, setViewport] = useState<any>(null)
  const [imageMetadata, setImageMetadata] = useState<any>(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    let isMounted = true

    const loadImage = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Initialize cornerstone
        const initialized = await initializeCornerstone()
        if (!initialized || !isMounted) return

        // If scanId is provided but no file, fetch the DICOM file from backend
        if (scanId && !file && !imageId) {
          try {
            // Fetch scan data to get file information
            const scanResponse = await fetch(`/api/scans/${scanId}`)
            
            if (!scanResponse.ok) {
              const errorData = await scanResponse.json().catch(() => ({}))
              throw new Error(errorData.message || `Failed to fetch scan data (${scanResponse.status})`)
            }

            const scanData = await scanResponse.json()
            if (!scanData.success || !scanData.scan) {
              throw new Error('Scan not found or invalid response')
            }

            console.log('Scan data loaded:', scanData.scan)

            // Get the first DICOM file from the scan
            const files = scanData.scan.files || []
            if (files.length === 0) {
              setError('No DICOM files found for this scan. Please upload DICOM files first.')
              setIsLoading(false)
              return
            }

            console.log('DICOM files found:', files.length)

            // Fetch the first DICOM file
            const firstFile = files[0]
            const fileUrl = `/${firstFile.filePath}`
            
            console.log('Fetching DICOM file from:', fileUrl)
            
            const fileResponse = await fetch(fileUrl)
            if (!fileResponse.ok) {
              throw new Error(`Failed to load DICOM file from server (${fileResponse.status}). File path: ${fileUrl}`)
            }

            const blob = await fileResponse.blob()
            console.log('DICOM file loaded, size:', blob.size, 'bytes')
            
            const blobUrl = URL.createObjectURL(blob)
            const finalImageId = `wadouri:${blobUrl}`

            // Enable the element for Cornerstone
            cornerstone.enable(element)

            // Load and display the image
            const image = await cornerstone.loadImage(finalImageId)
            
            if (!isMounted) return
            
            cornerstone.displayImage(element, image)

            // Get and store viewport
            const currentViewport = cornerstone.getViewport(element)
            setViewport(currentViewport)

            // Extract metadata
            const metadata = {
              patientName: patientName || 'Unknown',
              scanId: scanId || 'N/A',
              rows: image.rows || 'N/A',
              columns: image.columns || 'N/A',
              sliceThickness: 'N/A',
              studyDate: new Date().toISOString().split('T')[0],
            }

            if (image.data && typeof image.data.string === 'function') {
              try {
                metadata.sliceThickness = image.data.string('x00180050') || 'N/A'
                metadata.studyDate = image.data.string('x00080020') || metadata.studyDate
              } catch (e) {
                // Metadata extraction failed, use defaults
              }
            }

            setImageMetadata(metadata)
            setIsLoading(false)
            return
          } catch (err: any) {
            console.error('Error loading scan file:', err)
            setError(err.message || 'Failed to load DICOM file from scan.')
            setIsLoading(false)
            return
          }
        }

        // Check if we have a file to load
        if (!file && !imageId) {
          setError('No DICOM file provided. Please upload a DICOM file to view.')
          setIsLoading(false)
          return
        }

        // Enable the element for Cornerstone
        cornerstone.enable(element)

        let finalImageId = imageId

        // If a file is provided, create a blob URL
        if (file) {
          const arrayBuffer = await file.arrayBuffer()
          const uint8Array = new Uint8Array(arrayBuffer)
          const blob = new Blob([uint8Array], { type: 'application/dicom' })
          const blobUrl = URL.createObjectURL(blob)
          finalImageId = `wadouri:${blobUrl}`
        }

        if (!finalImageId) {
          setError('Invalid image identifier')
          setIsLoading(false)
          return
        }

        // Load and display the image
        const image = await cornerstone.loadImage(finalImageId)
        
        if (!isMounted) return
        
        cornerstone.displayImage(element, image)

        // Get and store viewport
        const currentViewport = cornerstone.getViewport(element)
        setViewport(currentViewport)

        // Extract metadata
        const metadata = {
          patientName: patientName || 'Unknown',
          scanId: scanId || 'N/A',
          rows: image.rows || 'N/A',
          columns: image.columns || 'N/A',
          sliceThickness: 'N/A',
          studyDate: new Date().toISOString().split('T')[0],
        }

        if (image.data && typeof image.data.string === 'function') {
          try {
            metadata.sliceThickness = image.data.string('x00180050') || 'N/A'
            metadata.studyDate = image.data.string('x00080020') || metadata.studyDate
          } catch (e) {
            // Metadata extraction failed, use defaults
          }
        }

        setImageMetadata(metadata)
        setIsLoading(false)
      } catch (err: any) {
        console.error('Error loading DICOM image:', err)
        if (isMounted) {
          setError(
            err.message || 
            'Failed to load DICOM image. Please ensure the file is a valid DICOM format (.dcm)'
          )
          setIsLoading(false)
        }
      }
    }

    loadImage()

    // Cleanup
    return () => {
      isMounted = false
      if (element && cornerstone) {
        try {
          cornerstone.disable(element)
        } catch (e) {
          // Element might not be enabled
        }
      }
    }
  }, [imageId, file, patientName, scanId])

  const handleZoomIn = () => {
    const element = elementRef.current
    if (!element || !viewport || !cornerstone) return

    const newViewport = { ...viewport, scale: viewport.scale * 1.2 }
    cornerstone.setViewport(element, newViewport)
    setViewport(newViewport)
  }

  const handleZoomOut = () => {
    const element = elementRef.current
    if (!element || !viewport || !cornerstone) return

    const newViewport = { ...viewport, scale: viewport.scale / 1.2 }
    cornerstone.setViewport(element, newViewport)
    setViewport(newViewport)
  }

  const handleRotate = () => {
    const element = elementRef.current
    if (!element || !viewport || !cornerstone) return

    const newViewport = { ...viewport, rotation: (viewport.rotation + 90) % 360 }
    cornerstone.setViewport(element, newViewport)
    setViewport(newViewport)
  }

  const handleReset = () => {
    const element = elementRef.current
    if (!element || !cornerstone) return

    cornerstone.reset(element)
    const currentViewport = cornerstone.getViewport(element)
    setViewport(currentViewport)
  }

  const handleWindowLevel = (direction: 'increase' | 'decrease') => {
    const element = elementRef.current
    if (!element || !viewport || !cornerstone) return

    const delta = direction === 'increase' ? 10 : -10
    const newViewport = {
      ...viewport,
      voi: {
        windowWidth: Math.max(1, (viewport.voi?.windowWidth || 100) + delta),
        windowCenter: (viewport.voi?.windowCenter || 50) + delta,
      },
    }
    cornerstone.setViewport(element, newViewport)
    setViewport(newViewport)
  }

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Metadata Header */}
      {imageMetadata && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted rounded-lg text-sm">
          <div>
            <p className="text-muted-foreground">Patient</p>
            <p className="font-medium">{imageMetadata.patientName}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Scan ID</p>
            <p className="font-medium">{imageMetadata.scanId}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Dimensions</p>
            <p className="font-medium">{imageMetadata.columns} × {imageMetadata.rows}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Study Date</p>
            <p className="font-medium">{imageMetadata.studyDate}</p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleZoomIn} variant="outline" size="sm" disabled={isLoading || !!error}>
          <ZoomIn className="w-4 h-4 mr-1" />
          Zoom In
        </Button>
        <Button onClick={handleZoomOut} variant="outline" size="sm" disabled={isLoading || !!error}>
          <ZoomOut className="w-4 h-4 mr-1" />
          Zoom Out
        </Button>
        <Button onClick={handleRotate} variant="outline" size="sm" disabled={isLoading || !!error}>
          <RotateCw className="w-4 h-4 mr-1" />
          Rotate
        </Button>
        <Button onClick={handleReset} variant="outline" size="sm" disabled={isLoading || !!error}>
          <Maximize2 className="w-4 h-4 mr-1" />
          Reset
        </Button>
        <Button onClick={() => handleWindowLevel('increase')} variant="outline" size="sm" disabled={isLoading || !!error}>
          W/L +
        </Button>
        <Button onClick={() => handleWindowLevel('decrease')} variant="outline" size="sm" disabled={isLoading || !!error}>
          W/L -
        </Button>
      </div>

      {/* Viewer Canvas - Full Size */}
      <Card className="flex-1 relative bg-black min-h-150 md:min-h-175 lg:min-h-200">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
            <div className="text-white text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <p>Loading DICOM image...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-4 z-10">
            <Alert variant="destructive" className="max-w-md">
              <AlertDescription>
                <p className="font-semibold mb-2">Failed to load DICOM image</p>
                <p className="text-sm">{error}</p>
                <p className="text-sm mt-2">
                  Please ensure the file is a valid DICOM format (.dcm or .dicom).
                </p>
              </AlertDescription>
            </Alert>
          </div>
        )}

        <div
          ref={elementRef}
          className="w-full h-full min-h-150 md:min-h-175 lg:min-h-200"
          style={{
            width: '100%',
            height: '100%',
          }}
        />
      </Card>

      {/* Instructions */}
      <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
        <p className="font-semibold mb-1">Viewer Controls:</p>
        <ul className="space-y-1 ml-4 list-disc">
          <li>Use Zoom In/Out buttons to adjust magnification</li>
          <li>Rotate button turns the image 90 degrees</li>
          <li>W/L (Window/Level) adjusts brightness and contrast</li>
          <li>Reset returns to original view settings</li>
          <li>Upload a .dcm or .dicom file to view DICOM images</li>
        </ul>
      </div>
    </div>
  )
}
