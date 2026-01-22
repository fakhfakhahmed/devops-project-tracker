import axios from 'axios';
import config from '../config';

const apiClient = axios.create({
    baseURL: config.apiServiceUrl,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Projects API
export const getProjects = async () => {
    const response = await apiClient.get('/api/projects');
    return response.data;
};

export const createProject = async (name, description) => {
    const response = await apiClient.post('/api/projects', { name, description });
    return response.data;
};

export const deleteProject = async (id) => {
    const response = await apiClient.delete(`/api/projects/${id}`);
    return response.data;
};

// Tasks API
export const getTasks = async (projectId) => {
    const params = projectId ? { projectId } : {};
    const response = await apiClient.get('/api/tasks', { params });
    return response.data;
};

export const createTask = async (title, description, projectId, status) => {
    const response = await apiClient.post('/api/tasks', {
        title,
        description,
        projectId,
        status
    });
    return response.data;
};

export const updateTask = async (id, updates) => {
    const response = await apiClient.put(`/api/tasks/${id}`, updates);
    return response.data;
};

export const deleteTask = async (id) => {
    const response = await apiClient.delete(`/api/tasks/${id}`);
    return response.data;
};

export default apiClient;
