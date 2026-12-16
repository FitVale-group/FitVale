import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { claro, escuro } from './tokens';
import { getTheme, setTheme as salvarTema } from '../Services/session';

const ThemeContext = createContext({ theme: escuro, mode: 'escuro', setMode: () => {} });

/** Guarda o tema escolhido. O tema escuro é o padrão do app. */
export function ThemeProvider({ children }) {
  const [mode, setModeState] = useState('escuro');
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    getTheme()
      .then((t) => setModeState(t === 'claro' ? 'claro' : 'escuro'))
      .catch(() => {})
      .finally(() => setPronto(true));
  }, []);

  const setMode = useCallback(async (novo) => {
    setModeState(novo);
    try {
      await salvarTema(novo);
    } catch (e) {
      // sem armazenamento: o tema vale só até fechar o app
    }
  }, []);

  const value = useMemo(() => ({ theme: mode === 'claro' ? claro : escuro, mode, setMode }), [mode, setMode]);

  if (!pronto) return null; // evita piscar o tema errado na abertura
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

/**
 * Cria os estilos da tela a partir do tema atual:
 *   const { theme, s } = useEstilos((t) => ({ titulo: { color: t.text } }));
 */
export function useEstilos(fabrica) {
  const { theme } = useTheme();
  const s = useMemo(() => StyleSheet.create(fabrica(theme)), [theme]);
  return { theme, s };
}
