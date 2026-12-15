const MODO = 'nuvem';

const URL_NUVEM = 'https://backend-ebvk.onrender.com';

const IP_LOCAL = '192.168.0.10';
const PORTA_LOCAL = 8080;

export const API_URL = (MODO === 'local' ? `http://${IP_LOCAL}:${PORTA_LOCAL}` : URL_NUVEM).replace(/\/+$/, '');

export const API_TIMEOUT_MS = 70000;

export const PUBNUB_KEYS = {
  subscribeKey: 'sub-c-fd20c9dc-60b4-496d-9f4c-e674f6a8d028',
  publishKey: 'pub-c-1f2dac6b-2f0c-4152-b9dc-4405d01faa74',
};
