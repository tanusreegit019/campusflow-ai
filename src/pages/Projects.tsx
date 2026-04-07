import { useState, useEffect } from 'react';
import { Plus, Search, Filter, LayoutGrid, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type Project } from '../store/useStore';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { ProjectGenerationModal } from '../components/projects/ProjectGenerationModal';
import { useToast } from '../store/useToastStore';
import axios from 'axios';

const Projects = () => {
    const { addToast } = useToast();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAIModalOpen, setIsAIModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | undefined>(undefined);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'All' | Project['status']>('All');

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/projects', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const formattedProjects = response.data.data.map((p: any) => ({
                id: p._id,
                title: p.title,
                subject: p.courseName,
                description: p.description,
                status: p.status,
                progress: p.progress,
                deadline: p.deadline || new Date().toISOString(),
                teamMembers: p.teamType === 'Team' ? ['Team'] : [],
                attachments: []
            }));
            setProjects(formattedProjects);
        } catch (error) {
            console.error('Failed to load projects:', error);
            addToast('Failed to load projects', 'error');
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleAddClick = () => {
        setEditingProject(undefined);
        setIsModalOpen(true);
    };

    const handleEditClick = (project: Project) => {
        setEditingProject(project);
        setIsModalOpen(true);
    };

    const handleSave = async (projectData: Omit<Project, 'id'>) => {
        try {
            const token = localStorage.getItem('token');
            const payload = {
                title: projectData.title,
                description: projectData.description,
                courseName: projectData.subject,
                deadline: projectData.deadline,
                teamType: projectData.teamMembers.length > 0 ? 'Team' : 'Solo',
                status: projectData.status,
                progress: projectData.progress
            };

            if (editingProject) {
                await axios.put(`http://localhost:5000/api/projects/${editingProject.id}`, payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                addToast('Project updated successfully', 'success');
            } else {
                await axios.post('http://localhost:5000/api/projects', payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                addToast('Project created successfully', 'success');
            }
            fetchProjects();
        } catch (error) {
            console.error('Failed to save project:', error);
            addToast('Failed to save project', 'error');
        }
    };

    const handleAIAdd = async (projectData: Omit<Project, 'id'>) => {
        try {
            const token = localStorage.getItem('token');
            const payload = {
                title: projectData.title,
                description: projectData.description,
                courseName: projectData.subject,
                deadline: projectData.deadline,
                teamType: 'Solo',
                status: 'Not Started',
                progress: 0
            };

            await axios.post('http://localhost:5000/api/projects', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            addToast('AI Project added successfully', 'success');
            fetchProjects();
        } catch (error) {
            console.error('Failed to add AI project:', error);
            addToast('Failed to save AI Project', 'error');
        }
    };

    const handleDeleteProject = async (id: string) => {
        if (confirm('Are you sure you want to delete this project?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/projects/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                addToast('Project deleted successfully', 'success');
                fetchProjects();
            } catch (error) {
                console.error('Failed to delete project:', error);
                addToast('Failed to delete project', 'error');
            }
        }
    };

    const filteredProjects = projects.filter(project => {
        const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            project.subject.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'All' || project.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const pendingCount = projects.filter(p => p.status !== 'Completed').length;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8 bg-background transition-colors duration-300">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Academic Projects</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        You have <span className="font-semibold text-primary">{pendingCount} active projects</span>.
                        Keep up the momentum!
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsAIModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-all font-medium border border-indigo-100 dark:border-indigo-800"
                    >
                        <Sparkles size={18} />
                        AI Suggestions
                    </button>
                    <button
                        onClick={handleAddClick}
                        className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 font-medium"
                    >
                        <Plus size={20} />
                        New Project
                    </button>
                </div>
            </header>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 items-center bg-white dark:bg-card p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors duration-300">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search projects..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-muted border-transparent rounded-xl focus:bg-white dark:focus:bg-card focus:border-primary/20 focus:ring-2 focus:ring-primary/20 transition-all outline-none text-gray-900 dark:text-white placeholder-gray-400"
                    />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
                    <Filter size={20} className="text-gray-400 min-w-[20px]" />
                    {['All', 'Not Started', 'In Progress', 'Completed'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status as any)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${statusFilter === status
                                ? 'bg-gray-900 dark:bg-primary text-white'
                                : 'bg-gray-50 dark:bg-muted text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-muted/80'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode='popLayout'>
                    {filteredProjects.length > 0 ? (
                        filteredProjects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onEdit={handleEditClick}
                                onDelete={handleDeleteProject}
                            />
                        ))
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-full py-20 text-center text-gray-500 dark:text-gray-400"
                        >
                            <div className="mx-auto w-16 h-16 bg-gray-100 dark:bg-muted rounded-full flex items-center justify-center mb-4">
                                <LayoutGrid size={32} className="text-gray-400 dark:text-gray-500" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No projects found</h3>
                            <p className="mt-1">Try adjusting your search or filters.</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <ProjectModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                initialData={editingProject}
            />

            <ProjectGenerationModal
                isOpen={isAIModalOpen}
                onClose={() => setIsAIModalOpen(false)}
                onAddProject={handleAIAdd}
            />
        </div>
    );
};

export default Projects;
