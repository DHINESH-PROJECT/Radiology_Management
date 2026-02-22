import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { promises as fs } from 'fs'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { verifyAuthToken } from '@/lib/auth'

export const runtime = 'nodejs'

const uploadSchema = z.object({
  patientId: z.string().min(1),
  patientName: z.string().min(1),
  scanType: z.preprocess(
    value => (typeof value === 'string' ? value.toUpperCase() : value),
    z.enum(['XRAY', 'MRI', 'CT'])
  ),
  bodyPart: z.string().min(1),
  priority: z.preprocess(
    value => (typeof value === 'string' ? value.toUpperCase() : value),
    z.enum(['ROUTINE', 'NORMAL', 'URGENT']).optional()
  ),
})

const allowedExtensions = ['.dcm', '.dicom']

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_')
}

function getUserIdFromAuth(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  const token = authHeader.replace('Bearer ', '')
  try {
    const payload = verifyAuthToken(token)
    return payload.userId
  } catch {
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const payload = uploadSchema.parse({
      patientId: formData.get('patientId'),
      patientName: formData.get('patientName'),
      scanType: formData.get('scanType'),
      bodyPart: formData.get('bodyPart'),
      priority: formData.get('priority') || undefined,
    })

    const files = formData.getAll('files')
    if (!files.length) {
      return NextResponse.json(
        { success: false, message: 'At least one DICOM file is required.' },
        { status: 400 }
      )
    }

    const scan = await prisma.scan.create({
      data: {
        patientId: payload.patientId,
        patientName: payload.patientName,
        scanType: payload.scanType,
        bodyPart: payload.bodyPart,
        priority: payload.priority || 'NORMAL',
        status: 'PROCESSING',
        uploadedById: getUserIdFromAuth(request) || undefined,
      },
    })

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'scans', scan.id)
    await fs.mkdir(uploadDir, { recursive: true })

    const savedFiles = [] as Array<{
      id: string
      fileName: string
      filePath: string
      fileSize: number
      mimeType: string
    }>

    for (const entry of files) {
      if (!(entry instanceof File)) continue

      const extension = path.extname(entry.name).toLowerCase()
      if (!allowedExtensions.includes(extension)) {
        continue
      }

      const safeName = sanitizeFileName(entry.name)
      const buffer = Buffer.from(await entry.arrayBuffer())
      const filePath = path.join(uploadDir, safeName)
      await fs.writeFile(filePath, buffer)

      savedFiles.push({
        id: scan.id,
        fileName: safeName,
        filePath: path.join('uploads', 'scans', scan.id, safeName),
        fileSize: entry.size,
        mimeType: entry.type || 'application/dicom',
      })
    }

    if (!savedFiles.length) {
      await prisma.scan.delete({ where: { id: scan.id } })
      return NextResponse.json(
        { success: false, message: 'No valid DICOM files were uploaded.' },
        { status: 400 }
      )
    }

    await prisma.scanFile.createMany({
      data: savedFiles.map(file => ({
        scanId: scan.id,
        fileName: file.fileName,
        filePath: file.filePath,
        fileSize: file.fileSize,
        mimeType: file.mimeType,
      })),
    })

    // Automatically update status to COMPLETED after successful upload
    await prisma.scan.update({
      where: { id: scan.id },
      data: { status: 'COMPLETED' },
    })

    return NextResponse.json({
      success: true,
      scanId: scan.id,
      fileCount: savedFiles.length,
      status: 'COMPLETED',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'Invalid input.', errors: error.flatten().fieldErrors },
        { status: 400 }
      )
    }
    console.error('Scan upload error:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
