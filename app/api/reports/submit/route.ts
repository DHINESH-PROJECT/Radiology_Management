import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const reportSchema = z.object({
  scanId: z.string().min(1),
  findings: z.string().min(1),
  impression: z.string().min(1),
  recommendations: z.string().min(1),
  radiologistName: z.string().min(1),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scanId, findings, impression, recommendations, radiologistName } = reportSchema.parse(body)

    const scan = await prisma.scan.findUnique({ where: { id: scanId } })
    if (!scan) {
      return NextResponse.json(
        { success: false, message: 'Scan not found.' },
        { status: 404 }
      )
    }

    const report = await prisma.report.upsert({
      where: { scanId },
      update: { findings, impression, recommendations, radiologistName },
      create: { scanId, findings, impression, recommendations, radiologistName },
    })

    await prisma.scan.update({
      where: { id: scanId },
      data: { status: 'REPORTED' },
    })

    return NextResponse.json({
      success: true,
      reportId: report.id,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'Invalid input.', errors: error.flatten().fieldErrors },
        { status: 400 }
      )
    }
    console.error('Report submission error:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
