import { NextRequest, NextResponse } from 'next/server'
import { generateAIReport } from '@/lib/ai-service'

/**
 * POST /api/ai/report
 * Generate an AI-assisted report
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scanId, radiologistName } = body

    if (!scanId || !radiologistName) {
      return NextResponse.json(
        { success: false, message: 'Scan ID and radiologist name are required' },
        { status: 400 }
      )
    }

    // Generate AI-assisted report
    await generateAIReport(scanId, radiologistName)

    return NextResponse.json({
      success: true,
      message: 'AI-assisted report generated successfully',
    })
  } catch (error) {
    console.error('Generate AI Report API Error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to generate report',
      },
      { status: 500 }
    )
  }
}
