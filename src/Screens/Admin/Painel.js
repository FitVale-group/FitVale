import React from 'react';
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Card, ErroTela, Header, Loading, Screen, SectionTitle } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import useSessao from '../../hooks/useSessao';
import { getResumoAdmin } from '../../Services/pagamentoService';
import { primeiroNome } from '../../utils/format';

/** Início da administração: números da academia e atalhos. */
export default function Painel({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    num: { width: '48%', marginBottom: 12 },
    valor: { fontSize: 30, fontWeight: 'bold' },
    rotulo: { color: t.muted, fontSize: 13, marginTop: 2 },
    atalho: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.card, borderRadius: 16, borderWidth: 1, borderColor: t.border, padding: 14, marginBottom: 10 },
    atalhoIcone: { width: 42, height: 42, borderRadius: 13, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
    atalhoTitulo: { color: t.text, fontSize: 15, fontWeight: 'bold' },
    atalhoSub: { color: t.muted, fontSize: 12, marginTop: 2 },
  }));
  const sessao = useSessao();
  const { dados, erro, carregando, atualizando, recarregar } = useCarregar(getResumoAdmin);

  const numeros = dados ? [
    ['Alunos', dados.alunos, theme.text],
    ['Mensalidades em dia', dados.pagamentos.pago, theme.success],
    ['Pendentes', dados.pagamentos.pendente, theme.warning],
    ['Vencidos', dados.pagamentos.vencido, theme.danger],
    ['Mensagens não lidas', dados.mensagensNaoLidas, theme.accent],
    ['Pedidos de treino abertos', dados.pedidosAbertos, theme.accent],
  ] : [];

  const atalhos = [
    ['card-outline', 'Confirmar pagamentos', 'Dê o ok na mensalidade dos alunos', () => navigation.navigate('Pagamentos')],
    ['chatbubbles-outline', 'Mensagens e reclamações', 'Responda alunos e instrutores', () => navigation.navigate('Chat')],
    ['megaphone-outline', 'Aviso geral', 'Envie um aviso para todos', () => navigation.navigate('AdminAviso')],
    ['star-outline', 'Feedbacks', `${dados?.feedbacks ?? 0} avaliações recebidas`, () => navigation.navigate('Feedbacks')],
  ];

  return (
    <Screen>
      <Header titulo={`Olá, ${primeiroNome(sessao?.userName) || 'administração'}`} subtitulo="Painel da academia FitVale" />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView
          contentContainerStyle={s.corpo}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
        >
          <View style={s.grade}>
            {numeros.map(([rotulo, valor, cor]) => (
              <Card key={rotulo} style={s.num}>
                <Text style={[s.valor, { color: cor }]}>{valor}</Text>
                <Text style={s.rotulo}>{rotulo}</Text>
              </Card>
            ))}
          </View>

          <SectionTitle titulo="Atalhos" />
          {atalhos.map(([icone, titulo, sub, ir]) => (
            <TouchableOpacity key={titulo} style={s.atalho} onPress={ir} activeOpacity={0.8}>
              <View style={s.atalhoIcone}><Icon name={icone} size={22} color={theme.accent} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.atalhoTitulo}>{titulo}</Text>
                <Text style={s.atalhoSub}>{sub}</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={theme.muted} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}
