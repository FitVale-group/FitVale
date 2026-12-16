import { api } from './api';
import { anexarFoto } from '../utils/upload';

export const getTreinos = () => api.get('/api/treinos');
export const getTreino = (id) => api.get(`/api/treinos/${id}`);
export const getExercicios = () => api.get('/api/exercicios');
export const getExercicio = (id) => api.get(`/api/exercicios/${id}`);
export const excluirTreino = (id) => api.delete(`/api/treinos/${id}`);

/** Treinos pré-montados da academia. */
export const getModelos = () => api.get('/api/modelos');
export const getModelo = (id) => api.get(`/api/modelos/${id}`);
/** Copia o modelo para a conta do aluno (instrutor pode informar o alunoId). */
export const adotarModelo = (id, alunoId) => api.post(`/api/modelos/${id}/adotar`, alunoId ? { alunoId } : {});

/** Instrutor: alunos e os treinos de cada um. */
export const getAlunos = (busca) => api.get('/api/alunos', busca ? { busca } : undefined);
export const getTreinosDoAluno = (alunoId) => api.get(`/api/alunos/${alunoId}/treinos`);

/**
 * Cria ou edita um treino.
 * @param {{id?:number, nomeTreino:string, grupoMuscular?:string, observacoes?:string,
 *          exercicios?:Array<{codExercicio:number, series:number, repeticoes:number, carga:number, descansoSeg:number}>,
 *          alunoId?:number, fotoUri?:string, removerFoto?:boolean}} treino
 *   - sem `id` cria; com `id` edita
 *   - alunoId: só para instrutor (o aluno sempre cria o treino para si)
 *   - sem `exercicios` (aluno renomeando treino de instrutor) a lista de exercícios não muda
 */
export function salvarTreino({ id, nomeTreino, grupoMuscular, observacoes, exercicios, alunoId, fotoUri, removerFoto }) {
  const form = new FormData();
  form.append('nomeTreino', nomeTreino);
  if (grupoMuscular) form.append('grupoMuscular', grupoMuscular);
  form.append('observacoes', observacoes || '');
  if (exercicios) form.append('exercicios', JSON.stringify(exercicios));
  if (alunoId) form.append('alunoId', String(alunoId));
  if (removerFoto) form.append('removerFoto', 'true');
  if (fotoUri) anexarFoto(form, fotoUri, 'foto');
  return api.post(id ? `/api/treinos/${id}` : '/api/treinos', form);
}
