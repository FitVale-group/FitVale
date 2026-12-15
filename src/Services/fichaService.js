import { api } from './api';

export const enviarFicha = (dados) => api.post('/api/fichas-tecnicas', dados);
export const getMinhaFicha = () => api.get('/api/fichas-tecnicas/minha');
export const getSolicitacoes = () => api.get('/api/fichas-tecnicas');
export const getFichaDoAluno = (alunoId) => api.get(`/api/fichas-tecnicas/aluno/${alunoId}`);
