import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getPerfil } from '../Services/usuarioService';

/** Carrega os dados do usuário logado toda vez que a tela ganha foco. */
export default function usePerfil() {
  const [perfil, setPerfil] = useState(null);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(() => {
    getPerfil()
      .then((p) => (setPerfil(p), setErro(null)))
      .catch(setErro);
  }, []);

  useFocusEffect(recarregar);

  return { perfil, erro, recarregar };
}
