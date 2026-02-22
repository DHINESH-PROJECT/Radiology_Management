import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  console.log('=== PDF Download Request ===')
  console.log('Report ID:', id)
  
  try {
    // Validate ID
    if (!id || id === 'undefined' || id === 'null') {
      console.error('Invalid report ID:', id)
      return NextResponse.json({ error: 'Invalid report ID' }, { status: 400 })
    }
    
    console.log('Fetching report from database...')
    
    const report = await prisma.report.findUnique({
      where: { id },
      include: { scan: true },
    })

    if (!report) {
      console.error('Report not found in database:', id)
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }

    console.log('Report found - generating text report')

    // Generate text report (always works, no dependencies)
    const textReport = `
================================================================================
                          RADIOLOGY REPORT
================================================================================

PATIENT INFORMATION
-------------------
Patient Name:     ${report.scan.patientName}
Patient ID:       ${report.scan.patientId}
Scan Type:        ${report.scan.scanType.toUpperCase()}
Report Date:      ${new Date(report.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

================================================================================

FINDINGS
--------
${report.findings || 'No findings recorded.'}

================================================================================

IMPRESSION
----------
${report.impression || 'No impression recorded.'}

================================================================================

RECOMMENDATIONS
---------------
${report.recommendations || 'No recommendations recorded.'}

================================================================================

REPORT INFORMATION
------------------
Radiologist:      ${report.radiologistName}
Report Generated: ${new Date().toLocaleString('en-US')}

================================================================================
`

    console.log('Text report generated successfully')
    
    return new NextResponse(textReport, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="Report_${report.scan.patientName.replace(/[^a-zA-Z0-9]/g, '_')}_${report.scan.patientId}.txt"`,
        'Content-Length': Buffer.byteLength(textReport, 'utf8').toString(),
      },
    })
    
  } catch (error) {
    console.error('=== REPORT DOWNLOAD ERROR ===')
    console.error('Error:', error)
    
    return NextResponse.json({ 
      error: 'Failed to generate report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
