'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Brain,
  Upload,
  FileText,
  Download,
  Loader2,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  User,
  Activity,
} from 'lucide-react';

interface ComparisonAnalysis {
  previousScan: {
    findings: string;
    abnormalities: any[];
    severity: string;
    confidence: number;
  };
  currentScan: {
    findings: string;
    abnormalities: any[];
    severity: string;
    confidence: number;
  };
  comparison: {
    progression: string;
    changes: string[];
    severity_change: string;
    recommendation: string;
    summary: string;
  };
  metadata: {
    patientName: string;
    patientId: string;
    scanType: string;
    bodyPart: string;
    previousDate: string;
    currentDate: string;
    analysisDate: string;
  };
}

export default function AIComparisonPage() {
  const [previousScan, setPreviousScan] = useState<File | null>(null);
  const [currentScan, setCurrentScan] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ComparisonAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Patient metadata
  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [scanType, setScanType] = useState('XRAY');
  const [bodyPart, setBodyPart] = useState('');

  const handlePreviousScanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPreviousScan(e.target.files[0]);
    }
  };

  const handleCurrentScanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCurrentScan(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!previousScan || !currentScan) {
      setError('Please upload both scans');
      return;
    }

    if (!patientName || !patientId || !bodyPart) {
      setError('Please fill in patient information');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('previousScan', previousScan);
      formData.append('currentScan', currentScan);
      formData.append('patientName', patientName);
      formData.append('patientId', patientId);
      formData.append('scanType', scanType);
      formData.append('bodyPart', bodyPart);

      const response = await fetch('/api/ai/compare', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!analysis) return;
    
    // Get the report element
    const reportElement = document.getElementById('comparison-report');
    if (!reportElement) return;

    // Use window.print() for PDF generation
    window.print();
  };

  const getSeverityColor = (severity: string) => {
    const colors = {
      LOW: 'bg-green-500',
      MEDIUM: 'bg-yellow-500',
      HIGH: 'bg-orange-500',
      CRITICAL: 'bg-red-500',
    };
    return colors[severity as keyof typeof colors] || 'bg-gray-500';
  };

  const getSeverityIcon = (change: string) => {
    if (change.includes('worse') || change.includes('progress')) {
      return <TrendingUp className="w-5 h-5 text-red-500" />;
    } else if (change.includes('improve')) {
      return <TrendingDown className="w-5 h-5 text-green-500" />;
    }
    return <Minus className="w-5 h-5 text-gray-500" />;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="w-8 h-8" />
            AI Comparative Scan Analysis
          </h1>
          <p className="text-muted-foreground mt-2">
            Upload previous and current scans for AI-powered comparative analysis
          </p>
        </div>
      </div>

      {!analysis ? (
        <>
          {/* Upload Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Previous Scan Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Previous Scan
                </CardTitle>
                <CardDescription>Upload the baseline/previous scan for comparison</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Input
                    id="previous-scan"
                    type="file"
                    accept="image/*,.dcm"
                    onChange={handlePreviousScanUpload}
                    className="hidden"
                  />
                  <Label htmlFor="previous-scan" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-12 h-12 text-muted-foreground" />
                      <p className="text-sm font-medium">
                        {previousScan ? previousScan.name : 'Click to upload previous scan'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        DICOM, JPEG, PNG (Max 50MB)
                      </p>
                    </div>
                  </Label>
                </div>
                {previousScan && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    File uploaded: {previousScan.name}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Current Scan Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Current Scan
                </CardTitle>
                <CardDescription>Upload the new/current scan for comparison</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Input
                    id="current-scan"
                    type="file"
                    accept="image/*,.dcm"
                    onChange={handleCurrentScanUpload}
                    className="hidden"
                  />
                  <Label htmlFor="current-scan" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-12 h-12 text-muted-foreground" />
                      <p className="text-sm font-medium">
                        {currentScan ? currentScan.name : 'Click to upload current scan'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        DICOM, JPEG, PNG (Max 50MB)
                      </p>
                    </div>
                  </Label>
                </div>
                {currentScan && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    File uploaded: {currentScan.name}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Patient Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="patientName">Patient Name</Label>
                  <Input
                    id="patientName"
                    placeholder="John Doe"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="patientId">Patient ID</Label>
                  <Input
                    id="patientId"
                    placeholder="P12345"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scanType">Scan Type</Label>
                  <select
                    id="scanType"
                    className="w-full border rounded-md px-3 py-2"
                    value={scanType}
                    onChange={(e) => setScanType(e.target.value)}
                  >
                    <option value="XRAY">X-Ray</option>
                    <option value="CT">CT Scan</option>
                    <option value="MRI">MRI</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bodyPart">Body Part</Label>
                  <Input
                    id="bodyPart"
                    placeholder="Chest, Head, etc."
                    value={bodyPart}
                    onChange={(e) => setBodyPart(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Analyze Button */}
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={handleAnalyze}
              disabled={loading || !previousScan || !currentScan}
              className="w-full md:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing Scans...
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5 mr-2" />
                  Analyze & Compare Scans
                </>
              )}
            </Button>
          </div>
        </>
      ) : (
        <>
          {/* Analysis Report */}
          <div className="flex justify-end gap-2 print:hidden">
            <Button variant="outline" onClick={() => setAnalysis(null)}>
              New Analysis
            </Button>
            <Button onClick={handleDownloadPDF}>
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>

          <div id="comparison-report" className="bg-white text-black p-8 space-y-6">
            {/* Report Header */}
            <div className="border-b-2 border-gray-300 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold">AI Comparative Analysis Report</h1>
                  <p className="text-lg text-gray-600 mt-1">
                    Radiology Management System
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Report Date</p>
                  <p className="font-semibold">{analysis.metadata.analysisDate}</p>
                </div>
              </div>
            </div>

            {/* Patient Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h2 className="text-xl font-bold mb-3">Patient Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Patient Name</p>
                  <p className="font-semibold">{analysis.metadata.patientName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Patient ID</p>
                  <p className="font-semibold">{analysis.metadata.patientId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Scan Type</p>
                  <p className="font-semibold">{analysis.metadata.scanType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Body Part</p>
                  <p className="font-semibold">{analysis.metadata.bodyPart}</p>
                </div>
              </div>
            </div>

            {/* Comparison Summary */}
            <div className="border-l-4 border-blue-500 pl-4 bg-blue-50 p-4 rounded">
              <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                {getSeverityIcon(analysis.comparison.progression)}
                Comparison Summary
              </h2>
              <p className="text-lg">{analysis.comparison.summary}</p>
              <div className="mt-3">
                <span className="text-sm font-semibold">Progression: </span>
                <span className="text-sm">{analysis.comparison.progression}</span>
              </div>
            </div>

            <Separator />

            {/* Findings Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Previous Scan Findings */}
              <div className="space-y-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Previous Scan ({analysis.metadata.previousDate})
                </h2>
                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Severity</p>
                    <Badge className={`${getSeverityColor(analysis.previousScan.severity)} mt-1`}>
                      {analysis.previousScan.severity}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Confidence</p>
                    <p className="text-lg font-semibold">
                      {(analysis.previousScan.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-2">Findings</p>
                    <p className="text-sm whitespace-pre-wrap">{analysis.previousScan.findings}</p>
                  </div>
                  {analysis.previousScan.abnormalities.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-2">Abnormalities</p>
                      <ul className="space-y-1">
                        {analysis.previousScan.abnormalities.map((abn: any, idx: number) => (
                          <li key={idx} className="text-sm">
                            • {abn.type} - {abn.severity}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Current Scan Findings */}
              <div className="space-y-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Current Scan ({analysis.metadata.currentDate})
                </h2>
                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Severity</p>
                    <Badge className={`${getSeverityColor(analysis.currentScan.severity)} mt-1`}>
                      {analysis.currentScan.severity}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Confidence</p>
                    <p className="text-lg font-semibold">
                      {(analysis.currentScan.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-2">Findings</p>
                    <p className="text-sm whitespace-pre-wrap">{analysis.currentScan.findings}</p>
                  </div>
                  {analysis.currentScan.abnormalities.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-2">Abnormalities</p>
                      <ul className="space-y-1">
                        {analysis.currentScan.abnormalities.map((abn: any, idx: number) => (
                          <li key={idx} className="text-sm">
                            • {abn.type} - {abn.severity}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Key Changes */}
            <div>
              <h2 className="text-xl font-bold mb-3">Key Changes Identified</h2>
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded space-y-2">
                {analysis.comparison.changes.map((change, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">▸</span>
                    <p className="text-sm">{change}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Severity Change */}
            <div>
              <h2 className="text-xl font-bold mb-3">Severity Assessment</h2>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm">
                  <span className="font-semibold">Previous: </span>
                  <Badge className={`${getSeverityColor(analysis.previousScan.severity)} mr-2`}>
                    {analysis.previousScan.severity}
                  </Badge>
                  <span className="mx-2">→</span>
                  <span className="font-semibold">Current: </span>
                  <Badge className={getSeverityColor(analysis.currentScan.severity)}>
                    {analysis.currentScan.severity}
                  </Badge>
                </p>
                <p className="text-sm mt-2">{analysis.comparison.severity_change}</p>
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h2 className="text-xl font-bold mb-3">Clinical Recommendations</h2>
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                <p className="text-sm whitespace-pre-wrap">{analysis.comparison.recommendation}</p>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t-2 border-gray-300 pt-4 mt-8">
              <p className="text-xs text-gray-600">
                This report was generated by AI-assisted analysis and should be reviewed by a qualified
                radiologist before clinical use. The AI system is designed to assist, not replace,
                professional medical judgment.
              </p>
              <p className="text-xs text-gray-600 mt-2">
                Report ID: {Math.random().toString(36).substr(2, 9).toUpperCase()} | Generated:{' '}
                {analysis.metadata.analysisDate}
              </p>
            </div>
          </div>
        </>
      )}

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #comparison-report,
          #comparison-report * {
            visibility: visible;
          }
          #comparison-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
