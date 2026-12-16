import React from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Avatar, Button, Card, EmptyState, ErroTela, Header, Loading, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import { getMinhaFicha } from '../../Services/fichaService';
import { abrirConversa } from '../../Services/chatService';
import { errorMessage } from '../../Services/api';
import { formatarData } from '../../utils/format';

/** Acompanha o pedido de treino: enviado -> instrutor assumiu -> treino emitido. */
export default function Solicitacao({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    passo: { flexDirection: 'row' },
    trilho: { alignItems: 'center', marginRight: 14 },
    bola: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: t.cardAlt },
    bolaOk: { backgroundColor: t.success },
    bolaAtual: { backgroundColor: t.primary },
    linhaV: { width: 2, flex: 1, backgroundColor: t.border, marginVertical: 4, minHeight: 24 },
    passoTitulo: { color: t.text, fontSize: 16, fontWeight: 'bold' },
    passoSub: { color: t.muted, fontSize: 13, marginTop: 3, lineHeight: 19, marginBottom: 14 },
    resumoTitulo: { color: t.text, fontSize: 15, fontWeight: 'bold', marginBottom: 10 },
    resumoLinha: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
    rotulo: { color: t.muted, fontSize: 13 },
    valor: { color: t.text, fontSize: 13, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
    instrutor: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 14 },
  }));
  const { dados: ficha, erro, carregando, atualizando, recarregar } = useCarregar(getMinhaFicha);

  async function conversar() {
    try {
      const conversa = await abrirConversa(ficha.instrutor.id);
      navigation.navigate('ChatConversa', { conversa });
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    }
  }

  const etapa = !ficha ? 0 : ficha.status === 'aberta' ? 1 : ficha.status === 'em_atendimento' ? 2 : 3;
  const passo = (n, titulo, sub, extra) => {
    const ok = n <= etapa; // etapas já concluídas
    const atual = n === etapa + 1;
    return (
      <View style={s.passo} key={n}>
        <View style={s.trilho}>
          <View style={[s.bola, ok && s.bolaOk, atual && s.bolaAtual]}>
            {ok ? <Icon name="checkmark" size={18} color="#fff" /> : <Text style={{ color: atual ? '#fff' : theme.muted, fontWeight: 'bold' }}>{n}</Text>}
          </View>
          {n < 3 ? <View style={s.linhaV} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.passoTitulo}>{titulo}</Text>
          <Text style={s.passoSub}>{sub}</Text>
          {extra}
        </View>
      </View>
    );
  };

  const resumo = ficha ? [
    ['Objetivo', ficha.objetivos], ['Frequência', ficha.diasTreino], ['Experiência', ficha.experiencia],
    ['Altura / Peso', `${ficha.altura} cm / ${ficha.peso} kg`], ['Restrições', ficha.restricoes],
  ].filter(([, v]) => v) : [];

  return (
    <Screen>
      <Header titulo="Meu pedido de treino" subtitulo={ficha ? `Enviado em ${formatarData(ficha.dataEmissao)}` : undefined} onVoltar={() => navigation.navigate('Main', { screen: 'Treinos' })} />
      {carregando ? (
        <Loading />
      ) : erro && !ficha ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : !ficha ? (
        <EmptyState icone="document-text-outline" titulo="Nenhum pedido ainda" texto="Responda a ficha técnica para um instrutor montar o seu treino." acao="Pedir um treino" onAcao={() => navigation.replace('FichaForm')} />
      ) : (
        <ScrollView
          contentContainerStyle={s.corpo}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
        >
          {passo(1, 'Pedido enviado', 'A sua ficha técnica já está com os instrutores da FitVale.')}
          {passo(
            2,
            etapa >= 2 ? 'Instrutor responsável' : 'Aguardando um instrutor',
            etapa >= 2
              ? 'Ele vai conversar com você pelo chat e montar o seu treino.'
              : ficha.preferidoNome
              ? `Você pediu para ${ficha.preferidoNome} cuidar do seu treino. Assim que ele (ou outro instrutor) assumir, avisamos aqui.`
              : 'Assim que um instrutor assumir o pedido, ele aparece aqui. Puxe a tela para atualizar.',
            etapa >= 2 && ficha.instrutor ? (
              <View>
                <View style={s.instrutor}>
                  <Avatar uri={ficha.instrutor.imagem} nome={ficha.instrutor.nome} tamanho={44} />
                  <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: 15, marginLeft: 12 }}>{ficha.instrutor.nome}</Text>
                </View>
                <Button titulo="Conversar com o instrutor" icone="chatbubble-ellipses-outline" pequeno onPress={conversar} style={{ alignSelf: 'flex-start', marginBottom: 14 }} />
              </View>
            ) : null
          )}
          {passo(
            3,
            etapa === 3 ? 'Treino emitido!' : 'Treino na sua conta',
            etapa === 3 ? 'O instrutor montou o seu treino. Você já pode vê-lo, renomear e tirar dúvidas pelo chat.' : 'Quando o instrutor terminar, o treino aparece na sua lista.',
            etapa === 3 ? (
              <Button titulo="Ver meus treinos" icone="barbell-outline" pequeno onPress={() => navigation.navigate('Main', { screen: 'Treinos' })} style={{ alignSelf: 'flex-start' }} />
            ) : null
          )}

          <Card style={{ marginTop: 18 }}>
            <Text style={s.resumoTitulo}>Resumo da sua ficha</Text>
            {resumo.map(([r, v]) => (
              <View key={r} style={s.resumoLinha}>
                <Text style={s.rotulo}>{r}</Text>
                <Text style={s.valor}>{v}</Text>
              </View>
            ))}
          </Card>

          {etapa === 3 ? (
            <Button titulo="Pedir outro treino ou ajuste" variante="secundario" onPress={() => navigation.navigate('FichaForm')} style={{ marginTop: 16 }} />
          ) : null}
        </ScrollView>
      )}
    </Screen>
  );
}
