'use client'

interface Workstation {
    id: string
    name: string
    specs: { cpu: string; gpu: string; ram: string }
    status: 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE'
    bookings: Array<{ id: string; user: { username: string } }>
}

interface WorkstationCardProps {
    workstation: Workstation
    onBook: () => void
}

export function WorkstationCard({ workstation, onBook }: WorkstationCardProps) {
    const getStatusColor = () => {
        switch (workstation.status) {
            case 'AVAILABLE':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            case 'IN_USE':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            case 'MAINTENANCE':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
        }
    }

    const getStatusIcon = () => {
        switch (workstation.status) {
            case 'AVAILABLE':
                return (
                    <div className="w-4 h-4 rounded-full bg-green-500 animate-pulse"></div>
                )
            case 'IN_USE':
                return (
                    <div className="w-4 h-4 rounded-full bg-red-500"></div>
                )
            case 'MAINTENANCE':
                return (
                    <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                )
        }
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{workstation.name}</h3>
                        <div className="flex items-center space-x-2 mt-2">
                            {getStatusIcon()}
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
                                {workstation.status.replace('_', ' ')}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                        </svg>
                        <span>{workstation.specs.cpu}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                        </svg>
                        <span>{workstation.specs.gpu}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        <span>{workstation.specs.ram}</span>
                    </div>
                </div>

                {workstation.status === 'IN_USE' && workstation.bookings.length > 0 && (
                    <div className="mb-4 p-2 bg-gray-50 dark:bg-gray-700 rounded text-sm">
                        <p className="text-gray-600 dark:text-gray-400">
                            In use by: <span className="font-medium text-gray-900 dark:text-white">{workstation.bookings[0].user.username}</span>
                        </p>
                    </div>
                )}

                <button
                    onClick={onBook}
                    disabled={workstation.status === 'MAINTENANCE'}
                    className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${workstation.status === 'AVAILABLE'
                            ? 'bg-primary-600 hover:bg-primary-700 text-white'
                            : workstation.status === 'IN_USE'
                                ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        }`}
                >
                    {workstation.status === 'AVAILABLE' ? 'Book Now' : workstation.status === 'IN_USE' ? 'Join Queue' : 'Unavailable'}
                </button>
            </div>
        </div>
    )
}
