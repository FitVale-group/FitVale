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
/** Mostra de quem é o código que o aluno informou (sem confirmar ainda). */
export const consultarCodigo = (codigo) => api.post('/api/admin/pagamentos/consultar', { codigo });
/** Dá o "ok" na mensalidade do aluno dono do código (o código do dia, que só aparece no app do aluno). */
export const confirmarPagamento = (codigo) => api.post('/api/admin/pagamentos', { codigo });
