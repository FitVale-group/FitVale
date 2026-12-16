import { api } from './api';

export const enviarFeedback = (mensagem, estrelas, permiteExibir = false) =>
  api.post('/api/feedback', { mensagem, estrelas, permiteExibir });

/** Comentários autorizados (com nomes fictícios) para a tela inicial. */
export const getFeedbacksPublicos = () => api.get('/api/feedbacks/publicos');

/** Administração */
export const getFeedbacksAdmin = () => api.get('/api/admin/feedbacks');
export const definirFeedbackOculto = (id, oculto) => api.post(`/api/admin/feedbacks/${id}/visibilidade`, { oculto });
