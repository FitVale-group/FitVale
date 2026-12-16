import React, { useState } from 'react';
import { Image, Linking, ScrollView, Text, View, Alert } from 'react-native';
import { Badge, Button, Card, ErroTela, Header, Loading, Screen, Segmented } from '../../components/ui';
import ExerciseThumb from '../../components/ExerciseThumb';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import { getExercicio } from '../../Services/treinoService';

const NIVEL = {
  iniciante: { titulo: 'Iniciante', tom: 'sucesso' },
  intermediario: { titulo: 'Intermediário', tom: 'aviso' },
  avancado: { titulo: 'Avançado', tom: 'perigo' },
};

/**
 * Detalhes de um exercício, para quem está começando e para quem já treina:
 * foto, passo a passo, dica, erros comuns, progressão e vídeo.
 */
export default function ExercicioDetalhe({ route, navigation }) {
  const { id } = route.params;
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingBottom: 40 },
    foto: { width: '100%', height: 230, backgroundColor: '#fff' },
    semFoto: { height: 150, alignItems: 'center', justifyContent: 'center', backgroundColor: t.cardAlt },
    pad: { paddingHorizontal: 20 },
    meta: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14, marginBottom: 6 },
    badge: { marginRight: 8, marginBottom: 6 },
    desc: { color: t.textSoft, fontSize: 15, lineHeight: 22, marginTop: 6, marginBottom: 16 },
    titulo: { color: t.text, fontSize: 17, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
    passo: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
    num: { width: 28, height: 28, borderRadius: 14, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    numTxt: { color: t.accent, fontWeight: 'bold', fontSize: 14 },
    passoTxt: { flex: 1, color: t.text, fontSize: 15, lineHeight: 22, paddingTop: 3 },
    caixa: { flexDirection: 'row', borderRadius: 14, padding: 14, marginBottom: 12 },
    caixaTitulo: { fontSize: 14, fontWeight: 'bold', marginBottom: 3 },
    caixaTxt: { color: t.textSoft, fontSize: 14, lineHeight: 20 },
  }));
  const [perfil, setPerfil] = useState('iniciante');
  const { dados: ex, erro, carregando, recarregar } = useCarregar(() => getExercicio(id));

  async function abrirVideo() {
    try {
      await Linking.openURL(ex.videoUrl);
    } catch (e) {
      Alert.alert('Não foi possível abrir o vídeo', 'Confira sua internet e tente de novo.');
    }
  }

  const Caixa = ({ icone, cor, fundo, titulo, texto }) =>
    texto ? (
      <View style={[s.caixa, { backgroundColor: fundo }]}>
        <Icon name={icone} size={22} color={cor} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[s.caixaTitulo, { color: cor }]}>{titulo}</Text>
          <Text style={s.caixaTxt}>{texto}</Text>
        </View>
      </View>
    ) : null;

  return (
    <Screen>
      <Header titulo={ex?.nome || 'Exercício'} subtitulo={ex?.grupoMuscular} onVoltar={() => navigation.goBack()} />
      {carregando ? (
        <Loading />
      ) : erro && !ex ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView contentContainerStyle={s.corpo} showsVerticalScrollIndicator={false}>
          {ex.imagemUrl ? (
            <Image source={{ uri: ex.imagemUrl }} style={s.foto} resizeMode="contain" />
          ) : (
            <View style={s.semFoto}>
              <ExerciseThumb grupo={ex.grupoMuscular} tamanho={90} raio={24} />
            </View>
          )}

          <View style={s.pad}>
            <View style={s.meta}>
              <View style={s.badge}><Badge titulo={NIVEL[ex.nivel]?.titulo || 'Iniciante'} tom={NIVEL[ex.nivel]?.tom || 'sucesso'} icone="speedometer-outline" /></View>
              {ex.grupoMuscular ? <View style={s.badge}><Badge titulo={ex.grupoMuscular} /></View> : null}
              {ex.equipamento ? <View style={s.badge}><Badge titulo={ex.equipamento} tom="neutro" icone="barbell-outline" /></View> : null}
            </View>
            {ex.descricao ? <Text style={s.desc}>{ex.descricao}</Text> : null}

            <Button
              titulo={ex.videoProprio ? 'Ver vídeo de execução' : 'Buscar vídeo no YouTube'}
              icone="play-circle-outline"
              onPress={abrirVideo}
            />
          </View>

          <Text style={[s.titulo, s.pad]}>Como você treina?</Text>
          <Segmented
            opcoes={[{ valor: 'iniciante', titulo: 'Estou começando' }, { valor: 'experiente', titulo: 'Já treino' }]}
            valor={perfil}
            onChange={setPerfil}
          />

          <View style={s.pad}>
            {perfil === 'iniciante' ? (
              <>
                {ex.passos?.length ? <Text style={[s.titulo, { marginTop: 4 }]}>Passo a passo</Text> : null}
                {ex.passos?.map((p, i) => (
                  <View key={i} style={s.passo}>
                    <View style={s.num}><Text style={s.numTxt}>{i + 1}</Text></View>
                    <Text style={s.passoTxt}>{p}</Text>
                  </View>
                ))}
                <Caixa icone="bulb-outline" cor={theme.accent} fundo={theme.primarySoft} titulo="Dica para quem está começando" texto={ex.dica} />
                <Caixa icone="warning-outline" cor={theme.warning} fundo={theme.warningSoft} titulo="Erros comuns" texto={ex.erros} />
                <Text style={[s.caixaTxt, { marginTop: 6, textAlign: 'center' }]}>Na dúvida, chame um instrutor: ele corrige sua postura na hora.</Text>
              </>
            ) : (
              <>
                <Caixa icone="trending-up-outline" cor={theme.success} fundo={theme.successSoft} titulo="Para evoluir" texto={ex.avancado} />
                <Caixa icone="warning-outline" cor={theme.warning} fundo={theme.warningSoft} titulo="Cuidado com" texto={ex.erros} />
                {ex.passos?.length ? (
                  <Card>
                    <Text style={[s.caixaTitulo, { color: theme.text, marginBottom: 8 }]}>Resumo da técnica</Text>
                    {ex.passos.map((p, i) => <Text key={i} style={[s.caixaTxt, { marginBottom: 4 }]}>{i + 1}. {p}</Text>)}
                  </Card>
                ) : null}
              </>
            )}
          </View>
        </ScrollView>
      )}
    </Screen>
  );
}
