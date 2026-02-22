'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, CheckCircle2, AlertCircle, Sparkles, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface ScanData {
  id: string
  patientName: string
  patientId: string
  scanType: string
  bodyPart: string
  studyDate: string
}

export default function CreateReportPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const scanId = searchParams.get('scanId')

  const [scan, setScan] = useState<ScanData | null>(null)
  const [findings, setFindings] = useState('')
  const [impression, setImpression] = useState('')
  const [recommendations, setRecommendations] = useState('')
  const [radiologistName, setRadiologistName] = useState('')
  
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [analysisComplete, setAnalysisComplete] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loadingMessage, setLoadingMessage] = useState('Fetching scan data...')

  useEffect(() => {
    if (!scanId) {
      setError('No scan ID provided. Please select a scan from the worklist.')
      return
    }

    // Fetch scan data and automatically run AI analysis
    fetchScanAndAnalyze()
  }, [scanId])

  const fetchScanAndAnalyze = async () => {
    try {
      setIsAnalyzing(true)
      setError('')
      setLoadingMessage('Loading scan information...')

      console.log('Starting scan fetch for scanId:', scanId)

      // Fetch scan details
      const scanResponse = await fetch(`/api/scans/${scanId}`)
      if (!scanResponse.ok) {
        console.error('Scan fetch failed:', scanResponse.status, scanResponse.statusText)
        throw new Error(`Failed to fetch scan (${scanResponse.status})`)
      }

      const scanData = await scanResponse.json()
      console.log('Scan data received:', scanData)
      
      if (!scanData.success || !scanData.scan) {
        throw new Error('Scan not found')
      }

      const scanInfo = scanData.scan
      setScan({
        id: scanInfo.id,
        patientName: scanInfo.patientName,
        patientId: scanInfo.patientId,
        scanType: scanInfo.scanType,
        bodyPart: scanInfo.bodyPart,
        studyDate: new Date(scanInfo.studyDate).toLocaleDateString(),
      })

      // Check if report already exists
      if (scanInfo.report) {
        console.log('Existing report found')
        setFindings(scanInfo.report.findings)
        setImpression(scanInfo.report.impression)
        setRecommendations(scanInfo.report.recommendations)
        setRadiologistName(scanInfo.report.radiologistName)
        setAnalysisComplete(true)
        setIsAnalyzing(false)
        setLoadingMessage('Existing report loaded')
        return
      }

      // Run AI analysis
      console.log('Starting AI analysis for scan:', scanInfo.id)
      setLoadingMessage('Analyzing scan with AI... This may take a moment.')
      
      const analysisResponse = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scanId: scanId,
          autoDetectPrevious: true,
        }),
      })

      if (!analysisResponse.ok) {
        const errorData = await analysisResponse.json().catch(() => ({}))
        console.error('AI Analysis HTTP Error:', analysisResponse.status, errorData)
        throw new Error(errorData.message || `AI analysis request failed (${analysisResponse.status})`)
      }

      const analysisData = await analysisResponse.json()
      
      if (!analysisData.success) {
        console.error('AI Analysis Failed:', analysisData)
        throw new Error(analysisData.message || 'AI analysis failed')
      }

      console.log('AI Analysis successful:', analysisData)

      // Auto-fill the report form with AI-generated data
      const analysis = analysisData.analysis
      
      // Format findings
      const findingsText = `${analysis.findings}\n\nDetected Abnormalities:\n${
        analysis.abnormalities.map((abn: any) => 
          `- ${abn.type} at ${abn.location} (${abn.severity} severity, ${(abn.confidence * 100).toFixed(1)}% confidence): ${abn.description}`
        ).join('\n')
      }`
      
      setFindings(findingsText)

      // Format impression based on severity
      const impressionText = analysis.comparison 
        ? `${analysis.comparison.summary}\n\nProgression: ${analysis.comparison.progression}\n\nOverall Severity: ${analysis.severity}`
        : `Overall Severity: ${analysis.severity}\n\nConfidence: ${(analysis.confidence * 100).toFixed(1)}%${
            analysis.requiresUrgentAttention ? '\n\n⚠️ URGENT ATTENTION REQUIRED' : ''
          }`
      
      setImpression(impressionText)

      // Format recommendations
      const recommendationsText = analysis.recommendations.join('\n\n')
      setRecommendations(recommendationsText)

      // Set default radiologist name (can be edited)
      setRadiologistName('AI-Assisted Analysis')

      setAnalysisComplete(true)
      setLoadingMessage('AI analysis complete!')
      
    } catch (err) {
      console.error('Analysis error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze scan'
      setError(`AI Analysis Warning: ${errorMessage}. You can still create a report manually.`)
      
      // Set template values so user can create a manual report
      setFindings(`[AI analysis not available - Please enter findings manually]\n\nScan Type: ${scan?.scanType}\nBody Part: ${scan?.bodyPart}\n\nFindings: `)
      setImpression('[Please provide clinical impression]')
      setRecommendations('[Please provide recommendations]')
      setRadiologistName('')
      
      setAnalysisComplete(false)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!findings || !impression || !recommendations || !radiologistName) {
      setError('All fields are required')
      return
    }

    if (!scanId) {
      setError('No scan ID available')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/reports/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scanId,
          findings,
          impression,
          recommendations,
          radiologistName,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit report')
      }

      setSuccess('Report submitted successfully!')
      
      // Redirect to reports page after 2 seconds
      setTimeout(() => {
        router.push('/dashboard/report')
      }, 2000)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit report')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!scanId) {
    return (
      <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-4xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No scan selected. Please go to the worklist and select a scan to create a report.
          </AlertDescription>
        </Alert>
        <Link href="/dashboard/worklist">
          <Button>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to Worklist
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Create Radiology Report</h1>
          <p className="text-muted-foreground mt-1">
            AI-Powered analysis with manual review and editing
          </p>
        </div>
        <Link href="/dashboard/worklist">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Worklist
          </Button>
        </Link>
      </div>

      {/* Patient Info Card */}
      {scan && (
        <Card className="border-border bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Patient & Scan Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Patient Name</p>
                <p className="font-medium">{scan.patientName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Patient ID</p>
                <p className="font-medium">{scan.patientId}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Scan Type</p>
                <p className="font-medium">{scan.scanType}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Body Part</p>
                <p className="font-medium">{scan.bodyPart}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Study Date</p>
                <p className="font-medium">{scan.studyDate}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Scan ID</p>
                <p className="font-medium text-xs">{scan.id}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Analysis Loading */}
      {isAnalyzing && (
        <Alert className="bg-blue-50 border-blue-200">
          <Sparkles className="h-4 w-4 text-blue-600 animate-pulse" />
          <AlertDescription className="text-blue-800">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {loadingMessage}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Analysis Complete Alert */}
      {analysisComplete && !isAnalyzing && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            AI analysis complete! Review and edit the findings below, then submit the report.
          </AlertDescription>
        </Alert>
      )}

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Success Alert */}
      {success && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}

      {/* Report Form */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Report Details</CardTitle>
          <CardDescription>
            Review and edit the AI-generated report. All fields can be modified before submission.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Findings */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Findings <span className="text-destructive">*</span>
              </label>
              <Textarea
                value={findings}
                onChange={(e) => setFindings(e.target.value)}
                placeholder="Detailed findings from the scan analysis..."
                className="min-h-50 border-border font-mono text-sm"
                required
                disabled={isAnalyzing}
              />
              <p className="text-xs text-muted-foreground">
                Detailed observations and abnormalities detected in the scan
              </p>
            </div>

            {/* Impression */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Impression <span className="text-destructive">*</span>
              </label>
              <Textarea
                value={impression}
                onChange={(e) => setImpression(e.target.value)}
                placeholder="Summary and clinical impression..."
                className="min-h-30 border-border"
                required
                disabled={isAnalyzing}
              />
              <p className="text-xs text-muted-foreground">
                Clinical impression and diagnosis summary
              </p>
            </div>

            {/* Recommendations */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Recommendations <span className="text-destructive">*</span>
              </label>
              <Textarea
                value={recommendations}
                onChange={(e) => setRecommendations(e.target.value)}
                placeholder="Recommended follow-up actions and treatments..."
                className="min-h-30 border-border"
                required
                disabled={isAnalyzing}
              />
              <p className="text-xs text-muted-foreground">
                Follow-up recommendations and suggested treatments
              </p>
            </div>

            {/* Radiologist Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Radiologist Name <span className="text-destructive">*</span>
              </label>
              <Input
                value={radiologistName}
                onChange={(e) => setRadiologistName(e.target.value)}
                placeholder="Dr. John Smith"
                className="border-border"
                required
                disabled={isAnalyzing}
              />
              <p className="text-xs text-muted-foreground">
                Name of the reviewing radiologist
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={isAnalyzing || isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting Report...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Submit Report
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/dashboard/worklist')}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI-Assisted Reporting
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-foreground">
          <p>
            • The report has been pre-filled with AI-generated analysis based on the scan
          </p>
          <p>
            • All fields are editable - please review and modify as needed
          </p>
          <p>
            • AI confidence scores and severity levels are included for reference
          </p>
          <p>
            • Once submitted, the scan status will be marked as REPORTED
          </p>
          {!analysisComplete && !isAnalyzing && (
            <p className="text-orange-600 font-medium mt-2">
              ⚠️ Note: Running in demo mode. Configure AI API keys for real analysis.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
