'use client'

import { useEffect, useState } from 'react'
import { Toast } from '@/components/ui/Toast'

interface Project {
    id: string
    projectName: string
    framework: string
    datasetSize: string
    estimatedHours: number
    demoCompleted: boolean
    createdAt: string
}

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

    const [formData, setFormData] = useState({
        projectName: '',
        framework: '',
        datasetSize: 'small',
        estimatedHours: 1,
        checkpointPath: ''
    })

    const fetchProjects = async () => {
        try {
            const res = await fetch('/api/projects')
            if (!res.ok) throw new Error('Failed to fetch')
            const data = await res.json()
            setProjects(data.projects)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProjects()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const res = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Failed to create project')
            }

            setToast({ message: 'Project created successfully!', type: 'success' })
            setShowForm(false)
            setFormData({ projectName: '', framework: '', datasetSize: 'small', estimatedHours: 1, checkpointPath: '' })
            fetchProjects()
        } catch (err) {
            setToast({
                message: err instanceof Error ? err.message : 'Failed to create project',
                type: 'error'
            })
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Projects</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your training projects</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                >
                    {showForm ? 'Cancel' : 'New Project'}
                </button>
            </div>

            {/* Create Project Form */}
            {showForm && (
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create New Project</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Project Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.projectName}
                                onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                                placeholder="My ML Project"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Framework *
                            </label>
                            <select
                                required
                                value={formData.framework}
                                onChange={(e) => setFormData({ ...formData, framework: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="">Select framework</option>
                                <option value="PyTorch">PyTorch</option>
                                <option value="TensorFlow">TensorFlow</option>
                                <option value="JAX">JAX</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Dataset Size *
                            </label>
                            <select
                                value={formData.datasetSize}
                                onChange={(e) => setFormData({ ...formData, datasetSize: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="small">Small (< 1GB)</option>
                                <option value="medium">Medium (1-10GB)</option>
                                <option value="large">Large (> 10GB)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Estimated Hours *
                            </label>
                            <input
                                type="number"
                                required
                                min="1"
                                value={formData.estimatedHours}
                                onChange={(e) => setFormData({ ...formData, estimatedHours: parseInt(e.target.value) })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Checkpoint Path *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.checkpointPath}
                                onChange={(e) => setFormData({ ...formData, checkpointPath: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                                placeholder="/path/to/checkpoints"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-2 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
                        >
                            Create Project
                        </button>
                    </form>
                </div>
            )}

            {/* Projects List */}
            <div className="grid gap-4">
                {projects.map((project) => (
                    <div key={project.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center space-x-3">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{project.projectName}</h3>
                                    {project.demoCompleted && (
                                        <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-xs font-medium">
                                            Demo Completed
                                        </span>
                                    )}
                                </div>

                                <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-500 dark:text-gray-400">Framework</p>
                                        <p className="font-medium text-gray-900 dark:text-white">{project.framework}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 dark:text-gray-400">Dataset Size</p>
                                        <p className="font-medium text-gray-900 dark:text-white capitalize">{project.datasetSize}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 dark:text-gray-400">Est. Hours</p>
                                        <p className="font-medium text-gray-900 dark:text-white">{project.estimatedHours}h</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 dark:text-gray-400">Created</p>
                                        <p className="font-medium text-gray-900 dark:text-white">
                                            {new Date(project.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {projects.length === 0 && !showForm && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
                        <p className="text-gray-500 dark:text-gray-400 mb-4">No projects yet</p>
                        <button
                            onClick={() => setShowForm(true)}
                            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                        >
                            Create Your First Project
                        </button>
                    </div>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    )
}
