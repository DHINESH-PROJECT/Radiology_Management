import { NextRequest, NextResponse } from 'next/server'
import PDFDocument from 'pdfkit'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // TODO: Fetch report data from database
    const reportData = {
      patientName: 'John Doe',
      patientId: 'P12345',
      scanType: 'X-Ray',
      date: new Date().toLocaleDateString(),
      findings: 'No acute cardiopulmonary abnormality.',
      impression: 'Normal chest X-ray.',
      recommendations: 'Follow-up imaging as clinically indicated.',
      radiologist: 'Dr. Smith',
    }

    // Create PDF
    const doc = new PDFDocument()
    const chunks: Buffer[] = []

    doc.on('data', chunk => chunks.push(chunk))

    // Add content to PDF
    doc.fontSize(20).text('RADIOLOGY REPORT', { align: 'center' }).moveDown()
    doc.fontSize(12).text('========================================', { align: 'center' }).moveDown()

    doc.fontSize(11).text(`Patient Name: ${reportData.patientName}`)
    doc.text(`Patient ID: ${reportData.patientId}`)
    doc.text(`Scan Type: ${reportData.scanType}`)
    doc.text(`Report Date: ${reportData.date}`).moveDown()

    doc.text('FINDINGS:', { underline: true }).moveDown(0.5)
    doc.fontSize(10).text(reportData.findings).moveDown()

    doc.fontSize(11).text('IMPRESSION:', { underline: true }).moveDown(0.5)
    doc.fontSize(10).text(reportData.impression).moveDown()

    doc.fontSize(11).text('RECOMMENDATIONS:', { underline: true }).moveDown(0.5)
    doc.fontSize(10).text(reportData.recommendations).moveDown(2)

    doc.fontSize(10).text(`Radiologist: ${reportData.radiologist}`)
    doc.text(`Report Generated: ${new Date().toLocaleString()}`)

    doc.end()

    return new Promise((resolve, reject) => {
      doc.on('finish', () => {
        const pdfBuffer = Buffer.concat(chunks)
        resolve(
          new NextResponse(pdfBuffer, {
            headers: {
              'Content-Type': 'application/pdf',
              'Content-Disposition': `attachment; filename="Report_${reportData.patientName}.pdf"`,
            },
          })
        )
      })
      doc.on('error', reject)
    })
  } catch (error) {
    console.error('PDF generation error:', error)
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scanId, findings, impression, conclusion } = body

    // TODO: Implement report submission logic
    // Steps:
    // 1. Validate report data
    // 2. Save report to database
    // 3. Update scan status to 'Reported'
    // 4. Generate PDF if needed
    // 5. Send notification if critical finding
    // 6. Return report ID and confirmation

    return NextResponse.json(
      {
        success: false,
        message: 'Report endpoint not yet implemented. Using mock submission for now.',
      },
      { status: 501 }
    )
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
