'use client'

import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavbarProps {
    user: {
        name: string
        email: string
        role: string
    }
}

export function Navbar({ user }: NavbarProps) {
    const pathname = usePathname()

    const isActive = (path: string) => pathname === path

    return (
        <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-8">
                        <Link href="/dashboard" className="text-xl font-bold text-primary-600">
                            TrainQueue
                        </Link>

                        <div className="hidden md:flex space-x-4">
                            <Link
                                href="/dashboard"
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard')
                                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                    }`}
                            >
                                Dashboard
                            </Link>

                            <Link
                                href="/dashboard/queue"
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard/queue')
                                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                    }`}
                            >
                                Queue
                            </Link>

                            <Link
                                href="/dashboard/projects"
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard/projects')
                                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                    }`}
                            >
                                Projects
                            </Link>

                            <Link
                                href="/dashboard/history"
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard/history')
                                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                    }`}
                            >
                                History
                            </Link>

                            {user.role === 'ADMIN' && (
                                <Link
                                    href="/dashboard/admin"
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard/admin')
                                            ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200'
                                            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                        }`}
                                >
                                    Admin
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="hidden md:block text-right">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{user.role}</p>
                        </div>

                        <button
                            onClick={() => signOut({ callbackUrl: '/login' })}
                            className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-md transition-colors"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    )
}
