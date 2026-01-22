import { useState, useEffect } from 'react';
import { getProjects, createProject, deleteProject, getTasks, createTask, updateTask, deleteTask } from '../api/projectAPI';
import './Dashboard.css';

function Dashboard({ user, onLogout }) {
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectDesc, setNewProjectDesc] = useState('');
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDesc, setNewTaskDesc] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadProjects();
    }, []);

    useEffect(() => {
        if (selectedProject) {
            loadTasks(selectedProject._id);
        }
    }, [selectedProject]);

    const loadProjects = async () => {
        try {
            const data = await getProjects();
            setProjects(data.projects);
        } catch (err) {
            setError('Failed to load projects');
        }
    };

    const loadTasks = async (projectId) => {
        try {
            const data = await getTasks(projectId);
            setTasks(data.tasks);
        } catch (err) {
            setError('Failed to load tasks');
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        if (!newProjectName.trim()) return;

        setLoading(true);
        try {
            await createProject(newProjectName, newProjectDesc);
            setNewProjectName('');
            setNewProjectDesc('');
            await loadProjects();
        } catch (err) {
            setError('Failed to create project');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProject = async (id) => {
        if (!confirm('Are you sure you want to delete this project?')) return;

        try {
            await deleteProject(id);
            if (selectedProject?._id === id) {
                setSelectedProject(null);
                setTasks([]);
            }
            await loadProjects();
        } catch (err) {
            setError('Failed to delete project');
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!newTaskTitle.trim() || !selectedProject) return;

        setLoading(true);
        try {
            await createTask(newTaskTitle, newTaskDesc, selectedProject._id, 'TODO');
            setNewTaskTitle('');
            setNewTaskDesc('');
            await loadTasks(selectedProject._id);
        } catch (err) {
            setError('Failed to create task');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateTaskStatus = async (taskId, newStatus) => {
        try {
            await updateTask(taskId, { status: newStatus });
            await loadTasks(selectedProject._id);
        } catch (err) {
            setError('Failed to update task');
        }
    };

    const handleDeleteTask = async (id) => {
        if (!confirm('Are you sure you want to delete this task?')) return;

        try {
            await deleteTask(id);
            await loadTasks(selectedProject._id);
        } catch (err) {
            setError('Failed to delete task');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        onLogout();
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>📊 DevOps Project Tracker</h1>
                <div className="user-info">
                    <span>Welcome, {user.name}!</span>
                    <button onClick={handleLogout} className="logout-btn">Logout</button>
                </div>
            </header>

            {error && <div className="error-banner">{error}</div>}

            <div className="dashboard-content">
                {/* Projects Section */}
                <div className="projects-section">
                    <h2>Projects</h2>

                    <form onSubmit={handleCreateProject} className="create-form">
                        <input
                            type="text"
                            placeholder="Project name"
                            value={newProjectName}
                            onChange={(e) => setNewProjectName(e.target.value)}
                            required
                        />
                        <input
                            type="text"
                            placeholder="Description (optional)"
                            value={newProjectDesc}
                            onChange={(e) => setNewProjectDesc(e.target.value)}
                        />
                        <button type="submit" disabled={loading}>+ Add Project</button>
                    </form>

                    <div className="projects-list">
                        {projects.length === 0 ? (
                            <p className="empty-state">No projects yet. Create your first one!</p>
                        ) : (
                            projects.map((project) => (
                                <div
                                    key={project._id}
                                    className={`project-card ${selectedProject?._id === project._id ? 'selected' : ''}`}
                                    onClick={() => setSelectedProject(project)}
                                >
                                    <h3>{project.name}</h3>
                                    <p>{project.description || 'No description'}</p>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteProject(project._id);
                                        }}
                                        className="delete-btn"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Tasks Section */}
                <div className="tasks-section">
                    {selectedProject ? (
                        <>
                            <h2>Tasks for: {selectedProject.name}</h2>

                            <form onSubmit={handleCreateTask} className="create-form">
                                <input
                                    type="text"
                                    placeholder="Task title"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Description (optional)"
                                    value={newTaskDesc}
                                    onChange={(e) => setNewTaskDesc(e.target.value)}
                                />
                                <button type="submit" disabled={loading}>+ Add Task</button>
                            </form>

                            <div className="tasks-grid">
                                <div className="task-column">
                                    <h3>📋 To Do</h3>
                                    {tasks.filter(t => t.status === 'TODO').map(task => (
                                        <TaskCard
                                            key={task._id}
                                            task={task}
                                            onStatusChange={handleUpdateTaskStatus}
                                            onDelete={handleDeleteTask}
                                        />
                                    ))}
                                </div>

                                <div className="task-column">
                                    <h3>🚧 In Progress</h3>
                                    {tasks.filter(t => t.status === 'IN_PROGRESS').map(task => (
                                        <TaskCard
                                            key={task._id}
                                            task={task}
                                            onStatusChange={handleUpdateTaskStatus}
                                            onDelete={handleDeleteTask}
                                        />
                                    ))}
                                </div>

                                <div className="task-column">
                                    <h3>✅ Done</h3>
                                    {tasks.filter(t => t.status === 'DONE').map(task => (
                                        <TaskCard
                                            key={task._id}
                                            task={task}
                                            onStatusChange={handleUpdateTaskStatus}
                                            onDelete={handleDeleteTask}
                                        />
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="empty-state">Select a project to view tasks</div>
                    )}
                </div>
            </div>
        </div>
    );
}

function TaskCard({ task, onStatusChange, onDelete }) {
    const statuses = ['TODO', 'IN_PROGRESS', 'DONE'];
    const statusLabels = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' };

    return (
        <div className="task-card">
            <h4>{task.title}</h4>
            <p>{task.description || 'No description'}</p>
            <div className="task-actions">
                <select
                    value={task.status}
                    onChange={(e) => onStatusChange(task._id, e.target.value)}
                    className="status-select"
                >
                    {statuses.map(status => (
                        <option key={status} value={status}>{statusLabels[status]}</option>
                    ))}
                </select>
                <button onClick={() => onDelete(task._id)} className="task-delete-btn">🗑️</button>
            </div>
        </div>
    );
}

export default Dashboard;
