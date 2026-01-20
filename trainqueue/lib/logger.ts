type LogLevel = 'info' | 'warn' | 'error' | 'debug'

interface LogContext {
    [key: string]: any
}

class Logger {
    private log(level: LogLevel, message: string, context?: LogContext) {
        const timestamp = new Date().toISOString()
        const logObject = {
            timestamp,
            level,
            message,
            ...context
        }

        // In production, this will be captured by Vercel logs
        if (level === 'error') {
            console.error(JSON.stringify(logObject))
        } else if (level === 'warn') {
            console.warn(JSON.stringify(logObject))
        } else {
            console.log(JSON.stringify(logObject))
        }
    }

    info(message: string, context?: LogContext) {
        this.log('info', message, context)
    }

    warn(message: string, context?: LogContext) {
        this.log('warn', message, context)
    }

    error(message: string, context?: LogContext) {
        this.log('error', message, context)
    }

    debug(message: string, context?: LogContext) {
        if (process.env.NODE_ENV === 'development') {
            this.log('debug', message, context)
        }
    }
}

export const logger = new Logger()

export function logInfo(message: string, context?: LogContext) {
    logger.info(message, context)
}

export function logWarn(message: string, context?: LogContext) {
    logger.warn(message, context)
}

export function logError(message: string, error?: unknown, context?: LogContext) {
    logger.error(message, {
        ...context,
        error: error instanceof Error ? {
            name: error.name,
            message: error.message,
            stack: error.stack
        } : error
    })
}

export function logDebug(message: string, context?: LogContext) {
    logger.debug(message, context)
}
