import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { createSafeRoute } from '@/lib/error-handler'
import { withAuth } from '@/lib/auth-middleware'
import { createAuditLog } from '@/lib/audit'

const projectSchema = z.object({
    projectName: z.string().min(1).max(100),
    framework: z.string().min(1),
    datasetSize: z.enum(['small', 'medium', 'large']),
    estimatedHours: z.number().min(1),
    checkpointPath: z.string().min(1),
    requirementsFilePath: z.string().optional()
})

// GET /api/projects - List user's projects
export const GET = createSafeRoute(async (request: NextRequest) => {
    return withAuth(request, async (req, userId) => {
        const projects = await prisma.project.findMany({
            where: {
                userId,
                deletedAt: null
            },
            select: {
                id: true,
                projectName: true,
                framework: true,
                datasetSize: true,
                estimatedHours: true,
                checkpointPath: true,
                demoCompleted: true,
                demoCompletedAt: true,
                createdAt: true
            },
            orderBy: { createdAt: 'desc' }
        })

        return NextResponse.json({ projects })
    })
})

// POST /api/projects - Create new project
export const POST = createSafeRoute(async (request: NextRequest) => {
    return withAuth(request, async (req, userId) => {
        const body = await req.json()
        const data = projectSchema.parse(body)

        const project = await prisma.project.create({
            data: {
                ...data,
                userId
            }
        })

        await createAuditLog({
            userId,
            action: 'PROJECT_CREATED',
            entityType: 'Project',
            entityId: project.id,
            details: { projectName: data.projectName }
        })

        return NextResponse.json({ project }, { status: 201 })
    })
})
