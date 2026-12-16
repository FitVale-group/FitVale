import React from 'react';
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Badge, ErroTela, Header, Loading, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import { getModelos } from '../../Services/treinoService';

/** Todos os treinos pré-montados da academia. Com `alunoId`, o instrutor aplica o treino a um aluno. */
export default function Modelos({ route, navigation }) {
  const alunoId = route.params?.alunoId;
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    card: { backgroundColor: t.card, borderRadius: 18, borderWidth: 1, borderColor: t.border, padding: 18, marginBottom: 14 },
    topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    nome: { color: t.text, fontSize: 19, fontWeight: 'bold', marginTop: 10 },
    desc: { color: t.muted, fontSize: 14, marginTop: 4, lineHeight: 20 },
    info: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
    item: { flexDirection: 'row', alignItems: 'center', marginRight: 16, marginBottom: 4 },
    itemTxt: { color: t.accent, fontSize: 13, fontWeight: '600', marginLeft: 5 },
  }));
  const { dados, erro, carregando, atualizando, recarregar } = useCarregar(getModelos);

  return (
    <Screen>
      <Header titulo="Treinos prontos" subtitulo="Montados pela equipe da FitVale" onVoltar={() => navigation.goBack()} />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView
          contentContainerStyle={s.corpo}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
        >
          {dados.map((m) => (
            <TouchableOpacity key={m.id} style={s.card} activeOpacity={0.85} onPress={() => navigation.navigate('ModeloDetalhe', { id: m.id, alunoId })}>
              <View style={s.topo}>
                <Badge titulo={m.nivel} />
                <Icon name="chevron-forward" size={18} color={theme.muted} />
              </View>
              <Text style={s.nome}>{m.nome}</Text>
              <Text style={s.desc}>{m.descricao}</Text>
              <View style={s.info}>
                <View style={s.item}><Icon name="time-outline" size={15} color={theme.accent} /><Text style={s.itemTxt}>{m.duracaoMin} min</Text></View>
                <View style={s.item}><Icon name="flame-outline" size={15} color={theme.accent} /><Text style={s.itemTxt}>{m.kcal} kcal</Text></View>
                <View style={s.item}><Icon name="calendar-outline" size={15} color={theme.accent} /><Text style={s.itemTxt}>{m.diasSemana}x por semana</Text></View>
                <View style={s.item}><Icon name="barbell-outline" size={15} color={theme.accent} /><Text style={s.itemTxt}>{m.totalExercicios} exercícios</Text></View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}
