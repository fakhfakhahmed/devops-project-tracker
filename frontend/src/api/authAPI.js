import axios from 'axios';
import config from '../config';

const authAPI = axios.create({
    baseURL: `${config.authServiceUrl}/api/auth`,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const signup = async (email, password, name) => {
    const response = await authAPI.post('/signup', { email, password, name });
    return response.data;
};

export const login = async (email, password) => {
    const response = await authAPI.post('/login', { email, password });
    return response.data;
};

export default authAPI;
