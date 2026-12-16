import React, { useState } from 'react';
import { Alert, Image, Modal, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Badge, Button, Card, ErroTela, Header, Loading, Screen, Segmented } from '../../components/ui';
import ExerciseThumb from '../../components/ExerciseThumb';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import useSessao from '../../hooks/useSessao';
import { excluirTreino, getTreino, salvarTreino } from '../../Services/treinoService';
import { abrirConversa } from '../../Services/chatService';
import { errorMessage } from '../../Services/api';
import { formatarData, textoSeries } from '../../utils/format';

const NIVEIS = ['iniciante', 'intermediario', 'avancado'];
const ROTULO_NIVEL = { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado' };

/** Números do treino (séries, tempo, nível) e um guia de como executar, para novatos e para quem já treina. */
function ResumoETreino({ treino, s, perfil, setPerfil }) {
  const series = treino.exercicios.reduce((t, e) => t + e.series, 0);
  const segundos = treino.exercicios.reduce((t, e) => t + e.series * ((e.unidade === 'reps' ? 40 : e.unidade === 'seg' ? e.repeticoes : e.repeticoes * 60) + e.descansoSeg), 0);
  const minutos = Math.max(5, Math.round(segundos / 300) * 5);
  const nivel = treino.exercicios.reduce((m, e) => Math.max(m, NIVEIS.indexOf(e.nivel)), 0);
  return (
    <>
      <View style={s.resumo}>
        <View style={s.resumoItem}><Text style={s.resumoNum}>{series}</Text><Text style={s.resumoRot}>séries</Text></View>
        <View style={s.resumoItem}><Text style={s.resumoNum}>~{minutos} min</Text><Text style={s.resumoRot}>duração</Text></View>
        <View style={s.resumoItem}><Text style={s.resumoNum}>{ROTULO_NIVEL[NIVEIS[nivel]]}</Text><Text style={s.resumoRot}>nível</Text></View>
      </View>
      <Text style={s.titulo}>Guia do treino</Text>
      <View style={{ marginHorizontal: -20 }}>
        <Segmented
          opcoes={[{ valor: 'iniciante', titulo: 'Estou começando' }, { valor: 'experiente', titulo: 'Já treino' }]}
          valor={perfil}
          onChange={setPerfil}
        />
      </View>
      <Card>
        <Text style={s.guiaTxt}>
          {perfil === 'iniciante'
            ? '1. Aqueça de 5 a 10 minutos (esteira leve ou bicicleta).\n2. Comece com carga leve: você deve terminar cada série sentindo que conseguiria fazer mais 2 repetições.\n3. Respeite o descanso indicado em cada exercício.\n4. Toque em um exercício para ver a foto, o passo a passo e o vídeo.\n5. Em caso de dúvida, chame um instrutor.'
            : '1. Aqueça com séries leves do primeiro exercício.\n2. Controle a cadência: cerca de 2 segundos na descida e subida firme.\n3. Quando fechar todas as séries com boa técnica, aumente a carga em pequenos passos.\n4. Confira em cada exercício a dica de progressão (pausas, unilateral, mais carga).\n5. Precisa de mais intensidade? Peça um novo treino a um instrutor.'}
        </Text>
      </Card>
    </>
  );
}

/** Um treino: exercícios com foto, séries, carga e descanso. Aluno e instrutor veem as ações permitidas. */
export default function TreinoDetalhe({ route, navigation }) {
  const { id } = route.params;
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    capa: { width: '100%', height: 170, borderRadius: 18, marginBottom: 14 },
    grupo: { color: t.accent, fontSize: 14, fontWeight: '700' },
    obs: { color: t.textSoft, fontSize: 14, lineHeight: 20, marginTop: 10 },
    meta: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
    titulo: { color: t.text, fontSize: 16, fontWeight: 'bold', marginTop: 22, marginBottom: 10 },
    linha: { flexDirection: 'row', alignItems: 'center' },
    nomeEx: { color: t.text, fontSize: 16, fontWeight: 'bold' },
    equip: { color: t.muted, fontSize: 12, marginTop: 2 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
    chip: { backgroundColor: t.primarySoft, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4, marginRight: 6, marginBottom: 4 },
    chipTxt: { color: t.accent, fontSize: 12, fontWeight: '700' },
    como: { color: t.muted, fontSize: 12, marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: t.border },
    resumo: { flexDirection: 'row', marginTop: 16 },
    resumoItem: { flex: 1, alignItems: 'center', backgroundColor: t.card, borderWidth: 1, borderColor: t.border, borderRadius: 14, paddingVertical: 12, marginHorizontal: 4 },
    resumoNum: { color: t.text, fontSize: 18, fontWeight: 'bold' },
    resumoRot: { color: t.muted, fontSize: 11, marginTop: 2 },
    guiaTxt: { color: t.textSoft, fontSize: 14, lineHeight: 21 },
    acoes: { marginTop: 24 },
    modalFundo: { flex: 1, backgroundColor: t.overlay, justifyContent: 'center', padding: 24 },
    modal: { backgroundColor: t.surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: t.border },
    modalTitulo: { color: t.text, fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
    input: { backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: 12, color: t.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
    modalBotoes: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 },
  }));
  const sessao = useSessao();
  const { dados: treino, erro, carregando, atualizando, recarregar } = useCarregar(() => getTreino(id));
  const [perfil, setPerfil] = useState('iniciante');
  const [renomeando, setRenomeando] = useState(false);
  const [novoNome, setNovoNome] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function renomear() {
    if (!novoNome.trim()) return;
    setSalvando(true);
    try {
      // sem a lista de exercícios: o servidor só troca o nome
      await salvarTreino({ id, nomeTreino: novoNome.trim(), observacoes: treino.observacoes });
      setRenomeando(false);
      recarregar();
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao() {
    Alert.alert('Excluir treino', `Excluir "${treino.nome}"? Essa ação não pode ser desfeita.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await excluirTreino(id);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Erro', errorMessage(e));
          }
        },
      },
    ]);
  }

  async function falarComInstrutor() {
    try {
      const conversa = await abrirConversa(treino.instrutorId);
      navigation.navigate('ChatConversa', { conversa });
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    }
  }

  return (
    <Screen>
      <Header titulo={treino?.nome || 'Treino'} subtitulo={treino?.grupoMuscular} onVoltar={() => navigation.goBack()} />
      {carregando ? (
        <Loading />
      ) : erro && !treino ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView
          contentContainerStyle={s.corpo}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
        >
          {treino.imagemUrl ? <Image source={{ uri: treino.imagemUrl }} style={s.capa} /> : null}

          <View style={s.meta}>
            {treino.origem === 'instrutor' ? (
              <Badge titulo={`Montado por ${treino.instrutorNome || 'instrutor'}`} icone="ribbon-outline" />
            ) : (
              <Badge titulo="Montado pelo aluno" tom="neutro" icone="person-outline" />
            )}
            <View style={{ width: 8 }} />
            <Badge titulo={`${treino.totalExercicios} exercícios`} tom="neutro" />
          </View>
          {treino.editadoPor ? (
            <Text style={[s.obs, { color: theme.muted, fontSize: 12 }]}>
              Última edição por {treino.editadoPor} em {formatarData(treino.atualizadoEm)}
            </Text>
          ) : null}
          {treino.observacoes ? <Text style={s.obs}>{treino.observacoes}</Text> : null}

          <ResumoETreino treino={treino} s={s} perfil={perfil} setPerfil={setPerfil} />

          <Text style={s.titulo}>Exercícios</Text>
          {treino.exercicios.map((e, i) => (
            <Card key={e.id} onPress={() => navigation.navigate('ExercicioDetalhe', { id: e.codExercicio })} style={{ marginBottom: 10 }}>
              <View style={s.linha}>
                <ExerciseThumb imagemUrl={e.imagemUrl} grupo={e.grupoMuscular} tamanho={60} />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={s.nomeEx}>{i + 1}. {e.nome}</Text>
                  {e.equipamento ? <Text style={s.equip}>{e.grupoMuscular} · {e.equipamento}</Text> : null}
                  <View style={s.chips}>
                    <View style={s.chip}><Text style={s.chipTxt}>{textoSeries(e.series, e.repeticoes, e.unidade)}</Text></View>
                    {e.carga > 0 ? <View style={s.chip}><Text style={s.chipTxt}>{String(e.carga).replace('.', ',')} kg</Text></View> : null}
                    {e.descansoSeg > 0 ? <View style={s.chip}><Text style={s.chipTxt}>{e.descansoSeg}s descanso</Text></View> : null}
                  </View>
                </View>
                <Icon name="chevron-forward" size={18} color={theme.muted} />
              </View>
              <Text style={s.como}>Toque para ver foto, passo a passo e vídeo</Text>
            </Card>
          ))}

          <View style={s.acoes}>
            {treino.permissoes.editarExercicios ? (
              <Button titulo="Editar treino" icone="create-outline" onPress={() => navigation.navigate('TreinoEditor', { treinoId: id, alunoId: sessao?.userType === 'instrutor' ? treino.alunoId : undefined })} />
            ) : null}
            <Button
              titulo="Mudar o nome"
              icone="text-outline"
              variante="suave"
              style={{ marginTop: 10 }}
              onPress={() => { setNovoNome(treino.nome); setRenomeando(true); }}
            />
            {sessao?.userType === 'aluno' && treino.instrutorId ? (
              <Button titulo={`Tirar dúvidas com ${treino.instrutorNome?.split(' ')[0] || 'o instrutor'}`} icone="chatbubble-ellipses-outline" variante="secundario" style={{ marginTop: 10 }} onPress={falarComInstrutor} />
            ) : null}
            {treino.permissoes.excluir ? (
              <Button titulo="Excluir treino" icone="trash-outline" variante="perigo" style={{ marginTop: 10 }} onPress={confirmarExclusao} />
            ) : null}
          </View>
        </ScrollView>
      )}

      <Modal visible={renomeando} transparent animationType="fade" onRequestClose={() => setRenomeando(false)}>
        <View style={s.modalFundo}>
          <View style={s.modal}>
            <Text style={s.modalTitulo}>Nome do treino</Text>
            <TextInput style={s.input} value={novoNome} onChangeText={setNovoNome} autoFocus maxLength={100} placeholder="Ex.: Treino A - Peito" placeholderTextColor={theme.muted} />
            <View style={s.modalBotoes}>
              <TouchableOpacity onPress={() => setRenomeando(false)} style={{ padding: 12 }}>
                <Text style={{ color: theme.muted, fontWeight: '700' }}>Cancelar</Text>
              </TouchableOpacity>
              <Button titulo="Salvar" pequeno carregando={salvando} onPress={renomear} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
