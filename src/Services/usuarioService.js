import { api } from './api';
import { anexarFoto } from '../utils/upload';

export const getPerfil = () => api.get('/api/me');
export const getInstrutores = () => api.get('/api/instrutores');
export const atualizarPerfil = (dados) => api.post('/api/me', dados);
export const trocarSenha = (senhaAtual, novaSenha) => api.post('/api/me/senha', { senhaAtual, novaSenha });

export function enviarFotoPerfil(uri) {
  const form = new FormData();
  anexarFoto(form, uri, 'foto');
  return api.post('/api/me/foto', form);
}
