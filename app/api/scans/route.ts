import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const scanType = searchParams.get('scanType')

  const scans = await prisma.scan.findMany({
    where: {
      status: status ? (status as any) : undefined,
      scanType: scanType ? (scanType as any) : undefined,
    },
    orderBy: { uploadedAt: 'desc' },
    include: {
      files: true,
      report: true,
    },
  })

  return NextResponse.json({ success: true, scans })
}
