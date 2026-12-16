import { api } from './api';

export const getConversas = () => api.get('/api/chat/conversas');
/** Abre (ou reaproveita) a conversa com outro usuário. Use 0 para o canal da FitVale. */
export const abrirConversa = (usuarioId) => api.post('/api/chat/conversas', { usuarioId });
/** `depois` = id da última mensagem que você já tem (0 = histórico completo). */
export const getMensagens = (conversaId, depois = 0) =>
  api.get(`/api/chat/conversas/${conversaId}/mensagens`, depois ? { depois: String(depois) } : undefined);
export const enviarMensagem = (conversaId, texto) => api.post(`/api/chat/conversas/${conversaId}/mensagens`, { texto });
export const getNaoLidas = () => api.get('/api/chat/nao-lidas');
/** Administração: aviso geral para todos. */
export const enviarAviso = (texto) => api.post('/api/admin/avisos', { texto });
