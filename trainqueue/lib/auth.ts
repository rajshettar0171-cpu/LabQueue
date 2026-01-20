import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import prisma from '@/lib/db'
import { logInfo, logWarn } from '@/lib/logger'

export const authOptions: NextAuthOptions = {
    session: {
        strategy: 'jwt',
    },
    pages: {
        signIn: '/login',
        error: '/login',
    },
    providers: [
        CredentialsProvider({
            name: 'credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    logWarn('Login attempt with missing credentials')
                    return null
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email },
                    select: {
                        id: true,
                        username: true,
                        email: true,
                        password: true,
                        role: true,
                        status: true
                    }
                })

                if (!user) {
                    logWarn('Login attempt for non-existent user', { email: credentials.email })
                    return null
                }

                if (user.status !== 'active') {
                    logWarn('Login attempt for suspended user', { email: credentials.email })
                    return null
                }

                const isPasswordValid = await compare(credentials.password, user.password)

                if (!isPasswordValid) {
                    logWarn('Login attempt with invalid password', { email: credentials.email })
                    return null
                }

                // Update last login
                await prisma.user.update({
                    where: { id: user.id },
                    data: { lastLoginAt: new Date() }
                })

                logInfo('User logged in successfully', { userId: user.id, email: user.email })

                return {
                    id: user.id,
                    email: user.email,
                    name: user.username,
                    role: user.role
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.role = user.role
            }
            return token
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string
                session.user.role = token.role as string
            }
            return session
        }
    }
}
