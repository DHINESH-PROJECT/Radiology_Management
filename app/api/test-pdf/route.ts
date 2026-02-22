import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function GET() {
  try {
    console.log('Testing PDFKit...')
    
    // Try to load PDFKit
    let PDFDocument: any
    try {
      PDFDocument = require('pdfkit')
      console.log('PDFKit loaded successfully')
    } catch (loadError) {
      console.error('Failed to load PDFKit:', loadError)
      return NextResponse.json({
        success: false,
        error: 'PDFKit not available',
        details: loadError instanceof Error ? loadError.message : 'Unknown error'
      })
    }

    // Try to create a simple PDF
    const doc = new PDFDocument()
    const chunks: Buffer[] = []

    doc.on('data', (chunk: Buffer) => chunks.push(chunk))
    doc.on('error', (err: Error) => {
      console.error('PDF stream error:', err)
    })

    doc.fontSize(20).text('Test PDF Document')
    doc.text('This is a test to verify PDFKit is working.')
    doc.end()

    return new Promise<NextResponse>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout'))
      }, 5000)

      doc.on('finish', () => {
        clearTimeout(timeout)
        const pdfBuffer = Buffer.concat(chunks)
        console.log('Test PDF generated:', pdfBuffer.length, 'bytes')
        
        resolve(
          new NextResponse(pdfBuffer, {
            headers: {
              'Content-Type': 'application/pdf',
              'Content-Disposition': 'attachment; filename="test.pdf"',
            },
          })
        )
      })

      doc.on('error', (err: Error) => {
        clearTimeout(timeout)
        reject(err)
      })
    })
  } catch (error) {
    console.error('Test PDF error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to generate test PDF',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 })
  }
}
