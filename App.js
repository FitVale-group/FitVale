import React, { useMemo } from 'react';
import 'react-native-gesture-handler';
import { LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import PubNub from 'pubnub';
import { PubNubProvider } from 'pubnub-react';
import StackRoutes from './src/Routes/StackRoutes';
import { navigationRef } from './src/Routes/navigationRef';
import { PUBNUB_KEYS } from './src/Services/apiConfig';

// Esconde os avisos amarelos na tela
LogBox.ignoreAllLogs(true);

function App() {
  // O userId real do chat é definido ao abrir uma conversa (ver Views/Chat.js)
  const pubnub = useMemo(() => new PubNub({ ...PUBNUB_KEYS, userId: 'fitvale-app' }), []);

  return (
    <PaperProvider>
      <NavigationContainer ref={navigationRef}>
        <PubNubProvider client={pubnub}>
          <StackRoutes />
        </PubNubProvider>
      </NavigationContainer>
    </PaperProvider>
  );
}

export default App;
