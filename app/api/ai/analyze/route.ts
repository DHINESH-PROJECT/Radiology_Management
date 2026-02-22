import { NextRequest, NextResponse } from 'next/server'
import { analyzeScan, getPreviousScan } from '@/lib/ai-service'
import { prisma } from '@/lib/prisma'

/**
 * POST /api/ai/analyze
 * Analyze a scan using AI
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scanId, previousScanId, autoDetectPrevious } = body

    if (!scanId) {
      return NextResponse.json(
        { success: false, message: 'Scan ID is required' },
        { status: 400 }
      )
    }

    // Verify scan exists
    const scan = await prisma.scan.findUnique({
      where: { id: scanId },
      include: { files: true },
    })

    if (!scan) {
      return NextResponse.json(
        { success: false, message: 'Scan not found' },
        { status: 404 }
      )
    }

    // Auto-detect previous scan if requested
    let comparisonScanId = previousScanId
    if (autoDetectPrevious && !comparisonScanId) {
      comparisonScanId = await getPreviousScan(
        scan.patientId,
        scanId,
        scan.scanType
      )
    }

    // Perform AI analysis
    const analysisResult = await analyzeScan(scanId, comparisonScanId || undefined)

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      comparedWith: comparisonScanId,
    })
  } catch (error) {
    console.error('AI Analysis API Error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to analyze scan',
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/ai/analyze?scanId=xxx
 * Get AI analysis results for a scan
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const scanId = searchParams.get('scanId')

    if (!scanId) {
      return NextResponse.json(
        { success: false, message: 'Scan ID is required' },
        { status: 400 }
      )
    }

    // Get all AI analyses for this scan
    const analyses = await prisma.aiAnalysis.findMany({
      where: { scanId },
      orderBy: { createdAt: 'desc' },
    })

    if (analyses.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No AI analysis found for this scan' },
        { status: 404 }
      )
    }

    // Parse JSON fields
    const parsedAnalyses = analyses.map((analysis: any) => ({
      ...analysis,
      abnormalities: JSON.parse(analysis.abnormalities),
      comparison: analysis.comparison ? JSON.parse(analysis.comparison) : null,
    }))

    return NextResponse.json({
      success: true,
      analyses: parsedAnalyses,
      latest: parsedAnalyses[0],
    })
  } catch (error) {
    console.error('Get AI Analysis API Error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to retrieve analysis',
      },
      { status: 500 }
    )
  }
}
