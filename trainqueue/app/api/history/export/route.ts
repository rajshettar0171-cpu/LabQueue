import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { createSafeRoute } from '@/lib/error-handler'
import { withAuth } from '@/lib/auth-middleware'
import { generateSessionHistoryPDF } from '@/lib/pdf-generator'
import { format, formatDuration, intervalToDuration } from 'date-fns'

// GET /api/history/export - Export session history as PDF
export const GET = createSafeRoute(async (request: NextRequest) => {
    return withAuth(request, async (req, userId) => {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { username: true, email: true }
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        const sessions = await prisma.trainingSession.findMany({
            where: {
                userId,
                status: 'COMPLETED'
            },
            include: {
                project: { select: { projectName: true } },
                workstation: { select: { name: true } }
            },
            orderBy: { startTime: 'desc' },
            take: 100 // Limit to last 100 sessions
        })

        const formattedSessions = sessions.map(session => {
            const duration = session.endTime
                ? intervalToDuration({ start: session.startTime, end: session.endTime })
                : null

            return {
                date: format(session.startTime, 'PP'),
                project: session.project.projectName,
                workstation: session.workstation.name,
                duration: duration ? formatDuration(duration) : 'N/A',
                epochs: session.epochsCompleted,
                checkpoints: session.checkpointsSaved,
                status: session.status
            }
        })

        const pdf = generateSessionHistoryPDF(
            user.username,
            user.email,
            formattedSessions
        )

        const buffer = Buffer.from(pdf.output('arraybuffer'))

        return new NextResponse(buffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="session-history-${format(new Date(), 'yyyy-MM-dd')}.pdf"`
            }
        })
    })
})
