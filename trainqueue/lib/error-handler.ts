import { NextResponse } from 'next/server'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { logError } from './logger'

export class AppError extends Error {
    constructor(
        public message: string,
        public statusCode: number = 500,
        public code?: string
    ) {
        super(message)
        this.name = 'AppError'
    }
}

export function handleError(error: unknown) {
    // Log the error
    logError('Unhandled error', error)

    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
        return NextResponse.json(
            {
                error: 'Validation Error',
                details: error.errors.map(e => ({
                    path: e.path.join('.'),
                    message: e.message
                }))
            },
            { status: 400 }
        )
    }

    // Handle Prisma errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
            return NextResponse.json(
                { error: 'A record with this value already exists' },
                { status: 409 }
            )
        }
        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Record not found' },
                { status: 404 }
            )
        }
    }

    // Handle custom AppError
    if (error instanceof AppError) {
        return NextResponse.json(
            { error: error.message, code: error.code },
            { status: error.statusCode }
        )
    }

    // Generic error
    return NextResponse.json(
        {
            error: process.env.NODE_ENV === 'production'
                ? 'Internal Server Error'
                : error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
    )
}

export function createSafeRoute<T extends any[], R>(
    handler: (...args: T) => Promise<R>
) {
    return async (...args: T) => {
        try {
            return await handler(...args)
        } catch (error) {
            return handleError(error)
        }
    }
}
