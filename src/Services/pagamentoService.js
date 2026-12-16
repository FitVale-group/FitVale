import { api } from './api';

/** Aluno: situação da mensalidade, código e histórico. */
export const getStatusPagamento = () => api.get('/api/pagamentos/status');

/** Administração */
export const getResumoAdmin = () => api.get('/api/admin/resumo');
export const getAlunosAdmin = ({ status, busca } = {}) => {
  const query = {};
  if (status) query.status = status;
  if (busca) query.busca = busca;
  return api.get('/api/admin/alunos', query);
};
/** Dá o "ok" na mensalidade. Informe `alunoId` ou o `codigo` (ex.: FV0001). */
export const confirmarPagamento = (dados) => api.post('/api/admin/pagamentos', dados);
