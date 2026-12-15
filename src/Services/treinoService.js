import { api } from './api';

export const getTreinos = () => api.get('/api/treinos');
export const getExercicios = () => api.get('/api/exercicios');

/**
 * Salva um treino.
 * @param {{nomeTreino:string, grupoMuscular:string, exercicios:Array, alunoId?:number, fotoUri?:string}} treino
 *   - alunoId: só para instrutor (o aluno sempre cria o treino para si)
 *   - exercicios: [{ codExercicio, series, repeticoes, carga }]
 */
export function salvarTreino({ nomeTreino, grupoMuscular, exercicios, alunoId, fotoUri }) {
  const form = new FormData();
  form.append('nomeTreino', nomeTreino);
  form.append('grupoMuscular', grupoMuscular);
  form.append('exercicios', JSON.stringify(exercicios));
  if (alunoId) form.append('alunoId', String(alunoId));
  if (fotoUri) {
    const extensao = (fotoUri.split('.').pop() || 'jpg').toLowerCase().split('?')[0];
    const tipo = extensao === 'png' ? 'image/png' : extensao === 'webp' ? 'image/webp' : 'image/jpeg';
    form.append('foto', { uri: fotoUri, name: `treino.${extensao}`, type: tipo });
  }
  return api.post('/api/treinos', form);
}
