import 'react-native-gesture-handler';
import React from 'react';
import { LogBox } from 'react-native';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import StackRoutes from './src/Routes/StackRoutes';
import { navigationRef } from './src/Routes/navigationRef';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

// Esconde os avisos amarelos na tela
LogBox.ignoreAllLogs(true);

function Raiz() {
  const { theme } = useTheme();
  // O fundo do navegador acompanha o tema (evita um "piscar" branco nas transições)
  const base = theme.mode === 'escuro' ? DarkTheme : DefaultTheme;
  const navTheme = { ...base, colors: { ...base.colors, background: theme.bg, card: theme.surface, text: theme.text, border: theme.border, primary: theme.primary } };
  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <StackRoutes />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Raiz />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
