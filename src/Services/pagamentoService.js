import { api } from './api';

export const getStatusPagamento = () => api.get('/api/pagamentos/status');
