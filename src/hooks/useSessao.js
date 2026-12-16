import { useEffect, useState } from 'react';
import { getSession } from '../Services/session';

/** Quem está logado: { userId, userType: 'aluno' | 'instrutor' | 'admin', userName } (null enquanto carrega). */
export default function useSessao() {
  const [sessao, setSessao] = useState(null);
  useEffect(() => {
    let ativo = true;
    getSession().then((s) => ativo && setSessao(s));
    return () => {
      ativo = false;
    };
  }, []);
  return sessao;
}
