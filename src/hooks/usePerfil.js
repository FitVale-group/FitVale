import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getPerfil } from '../Services/usuarioService';

/** Carrega os dados do usuário logado toda vez que a tela ganha foco. */
export default function usePerfil() {
  const [perfil, setPerfil] = useState(null);
  const [erro, setErro] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      getPerfil()
        .then((p) => ativo && (setPerfil(p), setErro(null)))
        .catch((e) => ativo && setErro(e));
      return () => {
        ativo = false;
      };
    }, [])
  );

  return { perfil, erro };
}
