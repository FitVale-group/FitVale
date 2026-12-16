/** Anexa uma foto escolhida no aparelho a um FormData (campo `campo`). */
export function anexarFoto(form, uri, campo = 'foto') {
  const extensao = (uri.split('.').pop() || 'jpg').toLowerCase().split('?')[0];
  const tipo = extensao === 'png' ? 'image/png' : extensao === 'webp' ? 'image/webp' : 'image/jpeg';
  form.append(campo, { uri, name: `${campo}.${extensao}`, type: tipo });
}
