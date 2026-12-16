/**
 * =====================================================================
 *  CONFIGURAÇÃO DO SERVIDOR  —  É O ÚNICO ARQUIVO QUE VOCÊ PRECISA EDITAR
 * =====================================================================
 *  Todo o app (login, treinos, chat, imagens...) usa o endereço daqui.
 *
 *  Servidor no Render:  MODO = 'nuvem'  e cole o link em URL_NUVEM
 *  Servidor no seu PC:  MODO = 'local'  e coloque o IP do PC em IP_LOCAL
 *      (descubra o IP no Windows com o comando  ipconfig  -> "Endereço IPv4")
 *      O celular e o PC precisam estar na MESMA rede Wi-Fi.
 */

// 'nuvem' ou 'local'
const MODO = 'nuvem';

// Link do seu serviço no Render (sem barra no final)
const URL_NUVEM = 'https://backend-ebvk.onrender.com';

// Servidor rodando no seu computador (só vale com MODO = 'local')
const IP_LOCAL = '192.168.0.10';
const PORTA_LOCAL = 8080;

// ---------------------------------------------------------------------
//  Daqui para baixo não precisa mexer
// ---------------------------------------------------------------------
export const API_URL = (MODO === 'local' ? `http://${IP_LOCAL}:${PORTA_LOCAL}` : URL_NUVEM).replace(/\/+$/, '');

// O Render (plano grátis) "dorme" após 15 min sem uso e leva cerca de 1 minuto para acordar.
export const API_TIMEOUT_MS = 70000;
