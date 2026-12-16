import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Button, Card, Header, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import { abrirConversa } from '../../Services/chatService';
import { errorMessage } from '../../Services/api';

const PERGUNTAS = [
  ['Como peço um treino a um instrutor?', 'Na aba Treinos, toque em "Pedir a um instrutor" e responda a ficha técnica. Um instrutor assume o pedido, conversa com você pelo chat e monta o treino na sua conta.'],
  ['Posso montar o meu próprio treino?', 'Sim. Em Treinos, toque em "Montar meu treino", escolha os exercícios e defina séries, repetições, carga e descanso. Você pode editar, renomear e excluir quando quiser.'],
  ['Posso editar um treino que o instrutor montou?', 'Você pode mudar o nome e tirar dúvidas com ele pelo chat. Para alterar os exercícios, peça ao instrutor: ele (ou outro instrutor) edita o treino ou monta um novo, mais intenso, se você quiser.'],
  ['Como pago a mensalidade?', 'O pagamento é feito na recepção da academia. Informe o seu código (aba Pagamentos) e a administração confirma. Depois disso, o status muda para "Pago" no app.'],
  ['Meu acesso foi bloqueado por mensalidade vencida. E agora?', 'Procure a recepção para regularizar. Assim que a administração confirmar o pagamento, você já consegue entrar de novo.'],
  ['Para que serve o chat "FitVale"?', 'É o canal oficial com a administração: avisos gerais da academia, dúvidas, elogios e reclamações.'],
];

/** Ajuda: perguntas frequentes e atalho para falar com a administração. */
export default function Ajuda({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    pergunta: { flexDirection: 'row', alignItems: 'center' },
    ptxt: { color: t.text, fontSize: 15, fontWeight: '600', flex: 1, marginRight: 10 },
    resp: { color: t.textSoft, fontSize: 14, lineHeight: 21, marginTop: 10 },
  }));
  const [aberta, setAberta] = useState(null);

  async function falar() {
    try {
      const conversa = await abrirConversa(0);
      navigation.navigate('ChatConversa', { conversa });
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    }
  }

  return (
    <Screen>
      <Header titulo="Central de ajuda" onVoltar={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={s.corpo}>
        {PERGUNTAS.map(([p, r], i) => (
          <Card key={p} style={{ marginBottom: 10 }} onPress={() => setAberta(aberta === i ? null : i)}>
            <View style={s.pergunta}>
              <Text style={s.ptxt}>{p}</Text>
              <Icon name={aberta === i ? 'chevron-up' : 'chevron-down'} size={18} color={theme.muted} />
            </View>
            {aberta === i ? <Text style={s.resp}>{r}</Text> : null}
          </Card>
        ))}
        <Button titulo="Falar com a FitVale" icone="chatbubble-ellipses-outline" onPress={falar} style={{ marginTop: 14 }} />
      </ScrollView>
    </Screen>
  );
}
