import { api } from './api';
import { saveSession } from './session';

/** Faz login, guarda a sessão no aparelho e devolve o usuário. */
export async function login(email, senha) {
  const { token, usuario } = await api.post('/api/auth/login', { email, senha }, { auth: false });
  await saveSession(token, usuario);
  return usuario;
}
