import React from 'react';
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Badge, Card, EmptyState, ErroTela, Header, Loading, Screen, SectionTitle } from '../../components/ui';
import TreinoCard from '../../components/TreinoCard';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import { getTreinos } from '../../Services/treinoService';
import { getMinhaFicha } from '../../Services/fichaService';

/** Aba "Treinos" do aluno: montar o próprio treino, pedir a um instrutor, usar um treino pronto e organizar tudo. */
export default function MeusTreinos({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    acoes: { flexDirection: 'row', justifyContent: 'space-between' },
    acao: { width: '31.5%', backgroundColor: t.card, borderRadius: 16, borderWidth: 1, borderColor: t.border, paddingVertical: 16, paddingHorizontal: 8, alignItems: 'center' },
    acaoIcone: { width: 44, height: 44, borderRadius: 14, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    acaoTxt: { color: t.text, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
    pedido: { marginBottom: 6, flexDirection: 'row', alignItems: 'center' },
    pedidoTitulo: { color: t.text, fontSize: 15, fontWeight: 'bold' },
    pedidoSub: { color: t.muted, fontSize: 13, marginTop: 2 },
  }));

  const { dados, erro, carregando, atualizando, recarregar } = useCarregar(async () => {
    const [treinos, ficha] = await Promise.all([getTreinos(), getMinhaFicha().catch(() => null)]);
    return { treinos, ficha };
  });

  const ficha = dados?.ficha;
  const pedidoAtivo = ficha && ficha.status !== 'atendida';
  const acoes = [
    { titulo: 'Montar meu treino', icone: 'add-circle-outline', ir: () => navigation.navigate('TreinoEditor', {}) },
    {
      titulo: pedidoAtivo ? 'Ver meu pedido' : 'Pedir a um instrutor',
      icone: 'ribbon-outline',
      ir: () => navigation.navigate(pedidoAtivo ? 'Solicitacao' : 'FichaForm'),
    },
    { titulo: 'Treinos prontos', icone: 'albums-outline', ir: () => navigation.navigate('Modelos') },
  ];

  return (
    <Screen>
      <Header titulo="Meus treinos" subtitulo="Monte, peça a um instrutor e organize do seu jeito" />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView
          contentContainerStyle={s.corpo}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
        >
          <View style={s.acoes}>
            {acoes.map((a) => (
              <TouchableOpacity key={a.titulo} style={s.acao} onPress={a.ir} activeOpacity={0.8}>
                <View style={s.acaoIcone}><Icon name={a.icone} size={24} color={theme.accent} /></View>
                <Text style={s.acaoTxt}>{a.titulo}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {pedidoAtivo ? (
            <Card onPress={() => navigation.navigate('Solicitacao')} style={{ marginTop: 16 }}>
              <View style={s.pedido}>
                <View style={{ flex: 1 }}>
                  <Text style={s.pedidoTitulo}>Pedido de treino em andamento</Text>
                  <Text style={s.pedidoSub}>
                    {ficha.status === 'aberta'
                      ? 'Aguardando um instrutor assumir o seu pedido.'
                      : `${ficha.instrutor?.nome || 'Um instrutor'} está montando o seu treino.`}
                  </Text>
                </View>
                <Badge titulo={ficha.status === 'aberta' ? 'Aguardando' : 'Em atendimento'} tom={ficha.status === 'aberta' ? 'aviso' : 'sucesso'} />
              </View>
            </Card>
          ) : null}

          <SectionTitle titulo="Treinos na sua conta" />
          {dados.treinos.length === 0 ? (
            <EmptyState
              icone="barbell-outline"
              titulo="Você ainda não tem treinos"
              texto="Monte o seu próprio treino, escolha um treino pronto ou peça a um instrutor."
              acao="Montar meu treino"
              onAcao={() => navigation.navigate('TreinoEditor', {})}
            />
          ) : (
            dados.treinos.map((t) => (
              <TreinoCard key={t.id} treino={t} onPress={() => navigation.navigate('TreinoDetalhe', { id: t.id })} />
            ))
          )}
        </ScrollView>
      )}
    </Screen>
  );
}
