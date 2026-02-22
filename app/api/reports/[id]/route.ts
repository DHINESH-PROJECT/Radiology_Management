import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const report = await prisma.report.findUnique({
      where: { id },
      include: { scan: true },
    })

    if (!report) {
      return NextResponse.json({ success: false, message: 'Report not found.' }, { status: 404 })
    }

    return NextResponse.json({ success: true, report })
  } catch (error) {
    console.error('Error fetching report:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to fetch report.' },
      { status: 500 }
    )
  }
}
