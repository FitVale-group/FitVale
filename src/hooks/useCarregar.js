import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

/**
 * Carrega dados do servidor sempre que a tela ganha foco.
 * Só mostra o "carregando" na primeira vez; depois atualiza em silêncio.
 *
 *   const { dados, erro, carregando, atualizando, recarregar } = useCarregar(() => getTreinos());
 */
export default function useCarregar(carregar) {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const funcao = useRef(carregar);
  funcao.current = carregar;

  const executar = useCallback(async (puxou = false) => {
    if (puxou) setAtualizando(true);
    try {
      setDados(await funcao.current());
      setErro(null);
    } catch (e) {
      setErro(e);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      executar();
    }, [executar])
  );

  const recarregar = useCallback(() => executar(true), [executar]);
  return { dados, setDados, erro, carregando, atualizando, recarregar };
}
