import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'REPORTED']),
})

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const scan = await prisma.scan.findUnique({
      where: { id },
      include: {
        files: true,
        report: true,
      },
    })

    if (!scan) {
      return NextResponse.json({ success: false, message: 'Scan not found.' }, { status: 404 })
    }

    return NextResponse.json({ success: true, scan })
  } catch (error) {
    console.error('Error fetching scan:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to fetch scan.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    // Check if scan exists
    const scan = await prisma.scan.findUnique({
      where: { id },
    })

    if (!scan) {
      return NextResponse.json({ success: false, message: 'Scan not found.' }, { status: 404 })
    }

    // Delete the scan (this will cascade delete related files and reports due to Prisma relations)
    await prisma.scan.delete({
      where: { id },
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Scan deleted successfully.' 
    })
  } catch (error) {
    console.error('Error deleting scan:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to delete scan.' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const body = await request.json()
    const { status } = updateStatusSchema.parse(body)

    // Check if scan exists
    const scan = await prisma.scan.findUnique({
      where: { id },
    })

    if (!scan) {
      return NextResponse.json({ success: false, message: 'Scan not found.' }, { status: 404 })
    }

    // Update the scan status
    const updatedScan = await prisma.scan.update({
      where: { id },
      data: { status },
      include: {
        files: true,
        report: true,
      },
    })

    return NextResponse.json({ 
      success: true, 
      scan: updatedScan,
      message: `Scan status updated to ${status}.` 
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'Invalid status value.', errors: error.flatten().fieldErrors },
        { status: 400 }
      )
    }
    console.error('Error updating scan status:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to update scan status.' },
      { status: 500 }
    )
  }
}
