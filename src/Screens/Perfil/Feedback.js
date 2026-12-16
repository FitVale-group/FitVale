import React, { useState } from 'react';
import { Alert, ScrollView, Switch, Text, View } from 'react-native';
import { Button, Card, Field, Header, Screen, Stars, TelaComTeclado } from '../../components/ui';
import { useEstilos } from '../../theme/ThemeContext';
import { enviarFeedback } from '../../Services/feedbackService';
import { errorMessage } from '../../Services/api';

/** Avaliação da academia. O aluno decide se o comentário pode aparecer na tela inicial (sempre com nome fictício). */
export default function Feedback({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    intro: { color: t.muted, fontSize: 14, lineHeight: 21, marginBottom: 18 },
    estrelas: { alignItems: 'center', marginBottom: 18 },
    permissao: { flexDirection: 'row', alignItems: 'center' },
    permTitulo: { color: t.text, fontSize: 15, fontWeight: '600' },
    permSub: { color: t.muted, fontSize: 12, marginTop: 3, lineHeight: 17 },
  }));
  const [estrelas, setEstrelas] = useState(0);
  const [mensagem, setMensagem] = useState('');
  const [permite, setPermite] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (estrelas === 0) return Alert.alert('Atenção', 'Escolha de 1 a 5 estrelas.');
    if (!mensagem.trim()) return Alert.alert('Atenção', 'Escreva um comentário para nos ajudar a melhorar.');
    setEnviando(true);
    try {
      await enviarFeedback(mensagem.trim(), estrelas, permite);
      Alert.alert('Obrigado!', 'Seu feedback foi enviado.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Screen>
      <Header titulo="Avaliar a FitVale" onVoltar={() => navigation.goBack()} />
      <TelaComTeclado>
        <ScrollView contentContainerStyle={s.corpo} keyboardShouldPersistTaps="handled">
          <Text style={s.intro}>Estamos sempre buscando melhorar a sua experiência. Conte o que você achou da academia e do app.</Text>
          <View style={s.estrelas}><Stars valor={estrelas} onChange={setEstrelas} tamanho={40} /></View>
          <Field label="Seu comentário" value={mensagem} onChangeText={setMensagem} multiline maxLength={500} placeholder="O que podemos fazer para melhorar?" inputStyle={{ minHeight: 120 }} />
          <Card style={{ marginBottom: 18 }}>
            <View style={s.permissao}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={s.permTitulo}>Pode mostrar meu comentário na tela inicial?</Text>
                <Text style={s.permSub}>Seu nome real nunca aparece: o comentário é exibido com um nome fictício.</Text>
              </View>
              <Switch value={permite} onValueChange={setPermite} trackColor={{ true: theme.primary, false: theme.borderStrong }} thumbColor="#fff" />
            </View>
          </Card>
          <Button titulo="Enviar avaliação" icone="send" carregando={enviando} onPress={enviar} />
        </ScrollView>
      </TelaComTeclado>
    </Screen>
  );
}
