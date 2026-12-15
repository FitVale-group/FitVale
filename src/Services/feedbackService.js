import { api } from './api';

export const enviarFeedback = (mensagem, estrelas) => api.post('/api/feedback', { mensagem, estrelas });
