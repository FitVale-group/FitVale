import { api } from './api';

/** Aluno: envia a ficha técnica (pedido de treino). `preferidoId` é opcional. */
export const enviarFicha = (dados) => api.post('/api/fichas-tecnicas', dados);
export const getMinhaFicha = () => api.get('/api/fichas-tecnicas/minha');

/** Instrutor */
export const getSolicitacoes = () => api.get('/api/fichas-tecnicas');
export const getFichaDoAluno = (alunoId) => api.get(`/api/fichas-tecnicas/aluno/${alunoId}`);
export const assumirFicha = (fichaId) => api.post(`/api/fichas-tecnicas/${fichaId}/assumir`, {});
