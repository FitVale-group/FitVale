import { api } from './api';

export const getConversas = () => api.get('/api/chat/conversas');
/** Abre (ou reaproveita) a conversa com outro usuário. Devolve { id, canal, contato }. */
export const abrirConversa = (usuarioId) => api.post('/api/chat/conversas', { usuarioId });
