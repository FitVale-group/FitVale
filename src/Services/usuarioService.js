import { api } from './api';

export const getPerfil = () => api.get('/api/me');
export const getInstrutores = () => api.get('/api/instrutores');
