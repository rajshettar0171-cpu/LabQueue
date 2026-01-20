import { NextResponse } from 'next/server'
import { hash } from 'bcryptjs'
import { z } from 'zod'
import prisma from '@/lib/db'
import { createSafeRoute } from '@/lib/error-handler'
import { logInfo } from '@/lib/logger'
import { createAuditLog } from '@/lib/audit'

const registerSchema = z.object({
    username: z.string().min(3).max(50),
    email: z.string().email(),
    password: z.string().min(8),
})

export const POST = createSafeRoute(async (request: Request) => {
    const body = await request.json()
    const { username, email, password } = registerSchema.parse(body)

    // Check if user exists
    const existing = await prisma.user.findFirst({
        where: {
            OR: [
                { email },
                { username }
            ]
        }
    })

    if (existing) {
        return NextResponse.json(
            { error: 'User already exists' },
            { status: 409 }
        )
    }

    // Hash password
    const hashedPassword = await hash(password, 12)

    // Create user
    const user = await prisma.user.create({
        data: {
            username,
            email,
            password: hashedPassword,
            role: 'STUDENT'
        },
        select: {
            id: true,
            username: true,
            email: true,
            role: true
        }
    })

    logInfo('New user registered', { userId: user.id, email: user.email })

    await createAuditLog({
        userId: user.id,
        action: 'USER_REGISTERED',
        entityType: 'User',
        entityId: user.id
    })

    return NextResponse.json(
        { message: 'User created successfully', user },
        { status: 201 }
    )
})
