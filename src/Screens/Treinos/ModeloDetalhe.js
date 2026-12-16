import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Chip, ErroTela, Header, Loading, Screen } from '../../components/ui';
import ExerciseThumb from '../../components/ExerciseThumb';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import useSessao from '../../hooks/useSessao';
import { adotarModelo, getModelo } from '../../Services/treinoService';
import { errorMessage } from '../../Services/api';
import { textoSeries } from '../../utils/format';

/** Um treino pronto: dias, exercícios e o botão para copiar para a conta (e editar depois, se quiser). */
export default function ModeloDetalhe({ route, navigation }) {
  const { id, alunoId } = route.params;
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    desc: { color: t.textSoft, fontSize: 15, lineHeight: 22, marginTop: 12 },
    info: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 },
    item: { flexDirection: 'row', alignItems: 'center', marginRight: 16, marginBottom: 4 },
    itemTxt: { color: t.accent, fontSize: 13, fontWeight: '600', marginLeft: 5 },
    dias: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 18 },
    diaTitulo: { color: t.text, fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
    linha: { flexDirection: 'row', alignItems: 'center' },
    nomeEx: { color: t.text, fontSize: 15, fontWeight: 'bold' },
    sub: { color: t.muted, fontSize: 12, marginTop: 3 },
    serie: { color: t.accent, fontSize: 14, fontWeight: '700' },
  }));
  const sessao = useSessao();
  const { dados: modelo, erro, carregando, recarregar } = useCarregar(() => getModelo(id));
  const [dia, setDia] = useState(0);
  const [salvando, setSalvando] = useState(false);

  const ehInstrutor = sessao?.userType === 'instrutor';
  const podeUsar = sessao?.userType === 'aluno' || (ehInstrutor && alunoId);

  async function usar() {
    setSalvando(true);
    try {
      const r = await adotarModelo(id, alunoId);
      const n = r.treinoIds.length;
      Alert.alert('Treino salvo!', `${n} ${n === 1 ? 'treino foi adicionado' : 'treinos foram adicionados'} à conta${ehInstrutor ? ' do aluno' : ' e já podem ser editados'}.`, [
        {
          text: 'OK',
          onPress: () => (ehInstrutor ? navigation.pop(2) : navigation.navigate('Main', { screen: 'Treinos' })),
        },
      ]);
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    } finally {
      setSalvando(false);
    }
  }

  const atual = modelo?.dias?.[dia];

  return (
    <Screen>
      <Header titulo={modelo?.nome || 'Treino pronto'} subtitulo={modelo?.objetivo} onVoltar={() => navigation.goBack()} />
      {carregando ? (
        <Loading />
      ) : erro && !modelo ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView contentContainerStyle={s.corpo}>
          <Badge titulo={modelo.nivel} />
          <Text style={s.desc}>{modelo.descricao}</Text>
          <View style={s.info}>
            <View style={s.item}><Icon name="time-outline" size={15} color={theme.accent} /><Text style={s.itemTxt}>{modelo.duracaoMin} min por sessão</Text></View>
            <View style={s.item}><Icon name="flame-outline" size={15} color={theme.accent} /><Text style={s.itemTxt}>{modelo.kcal} kcal</Text></View>
            <View style={s.item}><Icon name="calendar-outline" size={15} color={theme.accent} /><Text style={s.itemTxt}>{modelo.diasSemana}x por semana</Text></View>
          </View>

          {modelo.dias.length > 1 ? (
            <View style={s.dias}>
              {modelo.dias.map((d, i) => (
                <Chip key={d.dia} titulo={`Treino ${d.dia}`} ativo={dia === i} onPress={() => setDia(i)} />
              ))}
            </View>
          ) : null}

          <Text style={[s.diaTitulo, { marginTop: 14 }]}>{atual.nome}</Text>
          {atual.exercicios.map((e, i) => (
            <Card key={`${e.codExercicio}-${i}`} style={{ marginBottom: 10 }} onPress={() => navigation.navigate('ExercicioDetalhe', { id: e.codExercicio })}>
              <View style={s.linha}>
                <ExerciseThumb imagemUrl={e.imagemUrl} grupo={e.grupoMuscular} tamanho={56} />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={s.nomeEx}>{i + 1}. {e.nome}</Text>
                  <Text style={s.sub}>{e.grupoMuscular}{e.equipamento ? ` · ${e.equipamento}` : ''}</Text>
                </View>
                <Text style={s.serie}>{textoSeries(e.series, e.repeticoes, e.unidade)}</Text>
              </View>
              <Text style={[s.sub, { marginTop: 8 }]}>Toque para ver como fazer</Text>
            </Card>
          ))}

          {podeUsar ? (
            <Button
              titulo={ehInstrutor ? 'Aplicar ao aluno' : modelo.dias.length > 1 ? 'Salvar todos os treinos na minha conta' : 'Salvar na minha conta'}
              icone="download-outline"
              carregando={salvando}
              onPress={usar}
              style={{ marginTop: 18 }}
            />
          ) : null}
        </ScrollView>
      )}
    </Screen>
  );
}
