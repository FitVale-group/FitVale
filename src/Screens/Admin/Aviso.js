import React, { useState } from 'react';
import { Alert, ScrollView, Text } from 'react-native';
import { Button, Field, Header, Screen, TelaComTeclado } from '../../components/ui';
import { useEstilos } from '../../theme/ThemeContext';
import { enviarAviso } from '../../Services/chatService';
import { errorMessage } from '../../Services/api';

/** Administração: aviso geral. Cai no canal "FitVale" de todos os alunos e instrutores. */
export default function Aviso({ navigation }) {
  const { s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    info: { color: t.muted, fontSize: 14, lineHeight: 20, marginBottom: 16 },
  }));
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  function enviar() {
    if (!texto.trim()) return Alert.alert('Atenção', 'Escreva o aviso.');
    Alert.alert('Enviar para todos?', 'O aviso será entregue a todos os alunos e instrutores.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Enviar',
        onPress: async () => {
          setEnviando(true);
          try {
            const r = await enviarAviso(texto.trim());
            Alert.alert('Aviso enviado', `Entregue a ${r.destinatarios} pessoas.`, [{ text: 'OK', onPress: () => navigation.goBack() }]);
          } catch (e) {
            Alert.alert('Erro', errorMessage(e));
          } finally {
            setEnviando(false);
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <Header titulo="Aviso geral" onVoltar={() => navigation.goBack()} />
      <TelaComTeclado>
        <ScrollView contentContainerStyle={s.corpo} keyboardShouldPersistTaps="handled">
          <Text style={s.info}>Use para comunicar horários, manutenção, eventos e outros recados da academia. Cada pessoa recebe no chat “FitVale” e pode responder por lá.</Text>
          <Field label="Mensagem" value={texto} onChangeText={setTexto} multiline maxLength={1000} placeholder="Ex.: Amanhã a academia abre às 8h por causa do feriado." inputStyle={{ minHeight: 140 }} />
          <Button titulo="Enviar aviso" icone="megaphone-outline" carregando={enviando} onPress={enviar} />
        </ScrollView>
      </TelaComTeclado>
    </Screen>
  );
}
