/** Converte "YYYY-MM-DD" em Date no fuso local (new Date('2026-12-01') viraria 30/11 no Brasil). */
export function parseDataISO(valor) {
  if (!valor) return null;
  const [ano, mes, dia] = String(valor).slice(0, 10).split('-').map(Number);
  if (!ano || !mes || !dia) return null;
  return new Date(ano, mes - 1, dia);
}

export function calcularIdade(dataNasc) {
  const nasc = parseDataISO(dataNasc);
  if (!nasc) return null;
  const hoje = new Date();
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const aindaNaoFezAniversario =
    hoje.getMonth() < nasc.getMonth() || (hoje.getMonth() === nasc.getMonth() && hoje.getDate() < nasc.getDate());
  if (aindaNaoFezAniversario) idade -= 1;
  return idade;
}

/** "Vitor Gabriel Mandira Soares" -> "Vitor Soares" */
export function nomeCurto(nomeCompleto) {
  const partes = String(nomeCompleto || '').trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '';
  if (partes.length === 1) return partes[0];
  return `${partes[0]} ${partes[partes.length - 1]}`;
}

export function primeiroNome(nomeCompleto) {
  return String(nomeCompleto || '').trim().split(/\s+/)[0] || '';
}

/** "2026-12-05" -> "05/12/2026" */
export function formatarData(valor) {
  const data = parseDataISO(valor);
  if (!data) return '';
  const dd = String(data.getDate()).padStart(2, '0');
  const mm = String(data.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${data.getFullYear()}`;
}

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

/** "2026-12-05" -> "Dezembro 2026" */
export function mesAno(valor) {
  const data = parseDataISO(valor);
  return data ? `${MESES[data.getMonth()]} ${data.getFullYear()}` : '';
}

const dataHora = (valor) => {
  const m = String(valor || '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5])) : parseDataISO(valor);
};

/** "2026-12-15 14:30:00" -> "14:30" */
export function formatarHora(valor) {
  const d = dataHora(valor);
  return d ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
}

/** Hoje -> "14:30"; ontem -> "Ontem"; antes -> "10/12" (lista de conversas) */
export function formatarDiaOuHora(valor) {
  const d = dataHora(valor);
  if (!d) return '';
  const hoje = new Date();
  const mesmoDia = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (mesmoDia(d, hoje)) return formatarHora(valor);
  const ontem = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1);
  if (mesmoDia(d, ontem)) return 'Ontem';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Título do dia dentro da conversa: "Hoje", "Ontem" ou "10/12/2026". */
export function rotuloDia(valor) {
  const d = dataHora(valor);
  if (!d) return '';
  const hoje = new Date();
  const dias = Math.round((new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Ontem';
  return formatarData(valor);
}

/** "há 2 semanas", "há 3 dias", "hoje"... */
export function tempoRelativo(valor) {
  const d = dataHora(valor);
  if (!d) return '';
  const dias = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'ontem';
  if (dias < 7) return `há ${dias} dias`;
  if (dias < 30) {
    const n = Math.floor(dias / 7);
    return `há ${n} ${n === 1 ? 'semana' : 'semanas'}`;
  }
  if (dias < 365) {
    const n = Math.floor(dias / 30);
    return `há ${n} ${n === 1 ? 'mês' : 'meses'}`;
  }
  const n = Math.floor(dias / 365);
  return `há ${n} ${n === 1 ? 'ano' : 'anos'}`;
}

/** Séries x repetições respeitando a unidade do exercício: "3 x 12", "3 x 45 s", "1 x 10 min". */
export function textoSeries(series, repeticoes, unidade = 'reps') {
  const sufixo = unidade === 'seg' ? ' s' : unidade === 'min' ? ' min' : '';
  return `${series} x ${repeticoes}${sufixo}`;
}

/** Quantos dias faltam até a data (negativo = já passou). */
export function diasAte(valor) {
  const d = parseDataISO(valor);
  if (!d) return null;
  const hoje = new Date();
  return Math.round((d - new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) / 86400000);
}
