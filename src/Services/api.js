import { API_URL, API_TIMEOUT_MS } from './apiConfig';
import { getToken, clearSession } from './session';
import { resetToLogin } from '../Routes/navigationRef';

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Cliente HTTP único do app. Todas as telas falam com o servidor por aqui:
 *  - monta a URL a partir do apiConfig.js
 *  - envia o token de login
 *  - devolve só o campo `data` da resposta
 *  - transforma qualquer falha em ApiError com mensagem pronta para mostrar ao usuário
 */
async function request(method, path, { body, query, auth = true } = {}) {
  let url = `${API_URL}${path}`;
  if (query) {
    const qs = new URLSearchParams(query).toString();
    if (qs) url += `?${qs}`;
  }

  const headers = { Accept: 'application/json' };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (e) {
    const timedOut = e && e.name === 'AbortError';
    throw new ApiError(
      timedOut
        ? 'O servidor demorou para responder. Tente novamente em instantes.'
        : 'Não foi possível conectar ao servidor. Verifique sua internet.'
    );
  } finally {
    clearTimeout(timer);
  }

  let json = null;
  try {
    json = await response.json();
  } catch (e) {
    // resposta sem JSON (ex.: página de erro do servidor)
  }

  if (!response.ok || (json && json.success === false)) {
    if (response.status === 401 && auth) {
      await clearSession();
      resetToLogin();
    }
    throw new ApiError(
      (json && json.message) || `Erro inesperado do servidor (${response.status}).`,
      response.status,
      json && json.errors
    );
  }

  return json ? json.data : null;
}

export const api = {
  get: (path, query) => request('GET', path, { query }),
  post: (path, body, options = {}) => request('POST', path, { body, ...options }),
  delete: (path) => request('DELETE', path),
};

/** Mensagem amigável para exibir em Alert a partir de qualquer erro. */
export function errorMessage(error, fallback = 'Algo deu errado. Tente novamente.') {
  return error instanceof ApiError && error.message ? error.message : fallback;
}
