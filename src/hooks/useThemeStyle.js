import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getTheme } from '../Services/session';

/**
 * Devolve o objeto de estilos (claro/escuro) conforme o tema salvo.
 * Recarrega sempre que a tela ganha foco, então mudar o tema no perfil reflete nas outras telas.
 *
 *   const styles = useThemeStyle(styleClaro, styleEscuro);
 */
export default function useThemeStyle(styleClaro, styleEscuro) {
  const [tema, setTema] = useState('claro');

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      getTheme().then((t) => ativo && setTema(t));
      return () => {
        ativo = false;
      };
    }, [])
  );

  return tema === 'escuro' ? styleEscuro : styleClaro;
}
