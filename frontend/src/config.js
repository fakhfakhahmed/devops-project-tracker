const config = {
    authServiceUrl: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:3001',
    apiServiceUrl: import.meta.env.VITE_API_SERVICE_URL || 'http://localhost:3002',
};

export default config;
