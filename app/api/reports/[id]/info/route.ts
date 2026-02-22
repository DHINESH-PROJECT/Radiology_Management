import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * Debug endpoint to check if report exists and view its data
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    console.log('Checking report ID:', id)
    
    const report = await prisma.report.findUnique({
      where: { id },
      include: { scan: true },
    })

    if (!report) {
      return NextResponse.json({ 
        success: false,
        error: 'Report not found',
        receivedId: id 
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      report: {
        id: report.id,
        scanId: report.scanId,
        patientName: report.scan.patientName,
        patientId: report.scan.patientId,
        scanType: report.scan.scanType,
        hasFindings: !!report.findings,
        findingsLength: report.findings.length,
        hasImpression: !!report.impression,
        impressionLength: report.impression.length,
        hasRecommendations: !!report.recommendations,
        recommendationsLength: report.recommendations.length,
        radiologist: report.radiologistName,
        createdAt: report.createdAt,
      }
    })
  } catch (error) {
    console.error('Error fetching report info:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      receivedId: id
    }, { status: 500 })
  }
}
