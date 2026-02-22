import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Review and approve AI-generated analysis
 * Allows radiologists to review, modify, and approve AI findings
 */
export async function POST(request: NextRequest) {
  try {
    // TODO: Add proper authentication check
    // const session = await getServerSession();
    // if (!session) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const body = await request.json();
    const { analysisId, approved, reviewerNotes, modifiedFindings } = body;

    if (!analysisId) {
      return NextResponse.json({ error: 'Analysis ID required' }, { status: 400 });
    }

    // Get the AI analysis
    const aiAnalysis = await prisma.aiAnalysis.findUnique({
      where: { id: analysisId },
      include: { scan: true },
    });

    if (!aiAnalysis) {
      return NextResponse.json({ error: 'AI analysis not found' }, { status: 404 });
    }

    // Update AI analysis with review information
    const updatedAnalysis = await prisma.aiAnalysis.update({
      where: { id: analysisId },
      data: {
        requiresReview: false,
        reviewedBy: 'Radiologist', // TODO: Get from authenticated session
        reviewedAt: new Date(),
        // If findings were modified, update them
        ...(modifiedFindings && { findings: modifiedFindings }),
      },
    });

    // If approved, create or update the official report
    if (approved) {
      const reportData = {
        findings: modifiedFindings || aiAnalysis.findings,
        impression: generateImpression(aiAnalysis),
        recommendations: generateRecommendations(aiAnalysis),
        radiologistName: 'Unknown Radiologist', // TODO: Get from authenticated session
        isAiGenerated: true,
        aiConfidence: aiAnalysis.confidence,
        aiModel: aiAnalysis.modelVersion,
        comparedScanId: aiAnalysis.previousScanId,
      };

      // Check if report already exists
      const existingReport = await prisma.report.findUnique({
        where: { scanId: aiAnalysis.scanId },
      });

      if (existingReport) {
        // Update existing report
        await prisma.report.update({
          where: { scanId: aiAnalysis.scanId },
          data: reportData,
        });
      } else {
        // Create new report
        await prisma.report.create({
          data: {
            scanId: aiAnalysis.scanId,
            ...reportData,
          },
        });
      }

      // Update scan status to REPORTED
      await prisma.scan.update({
        where: { id: aiAnalysis.scanId },
        data: { status: 'REPORTED' },
      });
    }

    return NextResponse.json({
      success: true,
      analysis: updatedAnalysis,
      message: approved ? 'AI analysis approved and report generated' : 'AI analysis reviewed',
    });
  } catch (error) {
    console.error('Review error:', error);
    return NextResponse.json(
      { error: 'Failed to review analysis' },
      { status: 500 }
    );
  }
}

/**
 * Get all AI analyses requiring review
 */
export async function GET(request: NextRequest) {
  try {
    // TODO: Add proper authentication check
    // const session = await getServerSession();
    // if (!session) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const { searchParams } = new URL(request.url);
    const requiresReview = searchParams.get('requiresReview') === 'true';

    const aiAnalyses = await prisma.aiAnalysis.findMany({
      where: requiresReview ? { requiresReview: true } : {},
      include: {
        scan: {
          include: {
            uploadedBy: true,
            files: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({
      analyses: aiAnalyses,
      count: aiAnalyses.length,
    });
  } catch (error) {
    console.error('Error fetching analyses:', error);
    return NextResponse.json({ error: 'Failed to fetch analyses' }, { status: 500 });
  }
}

function generateImpression(aiAnalysis: any): string {
  const abnormalities = JSON.parse(aiAnalysis.abnormalities);

  if (abnormalities.length === 0) {
    return 'No significant abnormality detected. Study appears within normal limits.';
  }

  const severityText = {
    LOW: 'Mild abnormalities noted.',
    MEDIUM: 'Moderate abnormalities identified.',
    HIGH: 'Significant abnormalities detected.',
    CRITICAL: 'Critical findings requiring immediate attention.',
  };

  return `${severityText[aiAnalysis.severity as keyof typeof severityText]} ${abnormalities.map((a: any) => a.type).join(', ')} observed. ${aiAnalysis.comparison || ''}`;
}

function generateRecommendations(aiAnalysis: any): string {
  const abnormalities = JSON.parse(aiAnalysis.abnormalities);
  const recommendations = [];

  if (aiAnalysis.severity === 'CRITICAL' || aiAnalysis.severity === 'HIGH') {
    recommendations.push('Urgent clinical correlation recommended');
    recommendations.push('Consider immediate specialist consultation');
  }

  if (abnormalities.length > 0) {
    recommendations.push('Follow-up imaging in 3-6 months to assess progression');
  }

  if (aiAnalysis.confidence < 0.8) {
    recommendations.push('Additional imaging modalities may provide further characterization');
  }

  if (aiAnalysis.comparison) {
    recommendations.push('Continue current treatment plan and monitor response');
  }

  return recommendations.join('. ') + '.';
}
