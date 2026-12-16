import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button, Card, Field, Header, Loading, Screen, TelaComTeclado } from '../../components/ui';
import ExerciseThumb from '../../components/ExerciseThumb';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import { getTreino, salvarTreino } from '../../Services/treinoService';
import { errorMessage } from '../../Services/api';
import { escolherFoto } from '../../utils/foto';

const PADRAO_REPS = { reps: '12', seg: '30', min: '10' };
const ROTULO_UNIDADE = { reps: 'Reps', seg: 'Segundos', min: 'Minutos' };

/**
 * Cria ou edita um treino.
 *  - aluno: sem parâmetros (novo) ou { treinoId } (editar o próprio treino)
 *  - instrutor: { alunoId, alunoNome } para criar para um aluno; { treinoId, alunoId } para editar
 */
export default function TreinoEditor({ route, navigation }) {
  const { treinoId, alunoId, alunoNome } = route.params ?? {};
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    aviso: { backgroundColor: t.primarySoft, borderRadius: 12, padding: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center' },
    avisoTxt: { color: t.textSoft, fontSize: 13, flex: 1, marginLeft: 10 },
    capaBox: { height: 120, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.borderStrong, alignItems: 'center', justifyContent: 'center', marginBottom: 6, overflow: 'hidden' },
    capaTxt: { color: t.muted, marginTop: 6, fontSize: 13 },
    secao: { color: t.text, fontSize: 16, fontWeight: 'bold', marginTop: 18, marginBottom: 10 },
    topoEx: { flexDirection: 'row', alignItems: 'center' },
    nomeEx: { color: t.text, fontSize: 15, fontWeight: 'bold' },
    grupoEx: { color: t.muted, fontSize: 12, marginTop: 2 },
    iconBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
    campos: { flexDirection: 'row', marginTop: 12 },
    campo: { flex: 1, marginRight: 8 },
    campoLabel: { color: t.muted, fontSize: 11, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase' },
    campoInput: { backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: 10, color: t.text, paddingVertical: 8, paddingHorizontal: 10, fontSize: 16, textAlign: 'center' },
  }));

  const [carregando, setCarregando] = useState(Boolean(treinoId));
  const [salvando, setSalvando] = useState(false);
  const [nome, setNome] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [exercicios, setExercicios] = useState([]);
  const [fotoUri, setFotoUri] = useState(null);
  const [fotoAtual, setFotoAtual] = useState(null);
  const [removerFoto, setRemoverFoto] = useState(false);
  const contador = useRef(0);
  const novaChave = () => `ex-${(contador.current += 1)}`;

  // Editar: carrega o treino existente uma vez
  useEffect(() => {
    if (!treinoId) return;
    getTreino(treinoId)
      .then((t) => {
        setNome(t.nome);
        setObservacoes(t.observacoes || '');
        setFotoAtual(t.imagemUrl);
        setExercicios(
          t.exercicios.map((e) => ({
            chave: novaChave(),
            codExercicio: e.codExercicio, nome: e.nome, grupoMuscular: e.grupoMuscular, imagemUrl: e.imagemUrl, unidade: e.unidade,
            series: String(e.series), repeticoes: String(e.repeticoes), carga: String(e.carga).replace('.', ','), descansoSeg: String(e.descansoSeg),
          }))
        );
      })
      .catch((e) => {
        Alert.alert('Erro', errorMessage(e));
        navigation.goBack();
      })
      .finally(() => setCarregando(false));
  }, [treinoId]);

  // Exercícios marcados na tela "Escolher exercícios" chegam por parâmetro
  const escolhaId = route.params?.escolhaId;
  useEffect(() => {
    const escolhidos = route.params?.escolhidos;
    if (!escolhaId || !escolhidos) return;
    setExercicios((atuais) => [
      ...atuais,
      ...escolhidos.map((e) => ({
        chave: novaChave(),
        codExercicio: e.id, nome: e.nome, grupoMuscular: e.grupoMuscular, imagemUrl: e.imagemUrl, unidade: e.unidade,
        series: e.unidade === 'min' ? '1' : '3', repeticoes: PADRAO_REPS[e.unidade] || '12', carga: '0', descansoSeg: '60',
      })),
    ]);
    navigation.setParams({ escolhidos: undefined, escolhaId: undefined });
  }, [escolhaId]);

  const mudar = (chave, campo, valor) =>
    setExercicios((lista) => lista.map((e) => (e.chave === chave ? { ...e, [campo]: valor } : e)));
  const remover = (chave) => setExercicios((lista) => lista.filter((e) => e.chave !== chave));
  const mover = (indice, delta) =>
    setExercicios((lista) => {
      const destino = indice + delta;
      if (destino < 0 || destino >= lista.length) return lista;
      const copia = [...lista];
      [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
      return copia;
    });

  async function trocarFoto() {
    const uri = await escolherFoto();
    if (uri) {
      setFotoUri(uri);
      setRemoverFoto(false);
    }
  }

  async function salvar() {
    if (salvando) return;
    if (!nome.trim()) return Alert.alert('Atenção', 'Dê um nome ao treino (ex.: Treino A - Peito).');
    if (exercicios.length === 0) return Alert.alert('Atenção', 'Adicione pelo menos um exercício.');

    const lista = [];
    for (const e of exercicios) {
      const series = parseInt(e.series, 10);
      const reps = parseInt(e.repeticoes, 10);
      const carga = parseFloat(String(e.carga || '0').replace(',', '.'));
      const descanso = parseInt(e.descansoSeg || '0', 10);
      if (!(series > 0) || !(reps > 0) || Number.isNaN(carga) || Number.isNaN(descanso)) {
        return Alert.alert('Atenção', `Confira séries, repetições, carga e descanso de "${e.nome}".`);
      }
      lista.push({ codExercicio: e.codExercicio, series, repeticoes: reps, carga, descansoSeg: descanso });
    }

    setSalvando(true);
    try {
      await salvarTreino({
        id: treinoId, nomeTreino: nome.trim(), observacoes: observacoes.trim(), exercicios: lista,
        alunoId, fotoUri, removerFoto: removerFoto && !fotoUri,
      });
      Alert.alert('Pronto!', treinoId ? 'Treino atualizado.' : 'Treino salvo.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Não foi possível salvar', errorMessage(e));
    } finally {
      setSalvando(false);
    }
  }

  const capa = fotoUri || (!removerFoto ? fotoAtual : null);

  return (
    <Screen>
      <Header
        titulo={treinoId ? 'Editar treino' : 'Novo treino'}
        subtitulo={alunoNome ? `Aluno: ${alunoNome}` : undefined}
        onVoltar={() => navigation.goBack()}
      />
      {carregando ? (
        <Loading />
      ) : (
        <TelaComTeclado>
          <ScrollView contentContainerStyle={s.corpo} keyboardShouldPersistTaps="handled">
            {alunoNome && !treinoId ? (
              <View style={s.aviso}>
                <Icon name="information-circle-outline" size={20} color={theme.accent} />
                <Text style={s.avisoTxt}>Ao salvar, o treino aparece na conta de {alunoNome} e o pedido de treino dele é encerrado.</Text>
              </View>
            ) : null}

            <Field label="Nome do treino" placeholder="Ex.: Treino A - Peito e tríceps" value={nome} onChangeText={setNome} maxLength={100} />
            <Field label="Observações (opcional)" placeholder="Ex.: descanse 60s entre as séries" value={observacoes} onChangeText={setObservacoes} multiline maxLength={500} />

            <TouchableOpacity style={s.capaBox} onPress={trocarFoto} activeOpacity={0.8}>
              {capa ? (
                <Image source={{ uri: capa }} style={{ width: '100%', height: '100%' }} />
              ) : (
                <>
                  <Icon name="image-outline" size={28} color={theme.muted} />
                  <Text style={s.capaTxt}>Adicionar foto de capa (opcional)</Text>
                </>
              )}
            </TouchableOpacity>
            {capa ? (
              <TouchableOpacity onPress={() => { setFotoUri(null); setRemoverFoto(true); }} style={{ alignSelf: 'flex-end', padding: 6 }}>
                <Text style={{ color: theme.danger, fontWeight: '600', fontSize: 13 }}>Remover foto</Text>
              </TouchableOpacity>
            ) : null}

            <Text style={s.secao}>Exercícios ({exercicios.length})</Text>
            {exercicios.map((e, i) => (
              <Card key={e.chave} style={{ marginBottom: 12 }}>
                <View style={s.topoEx}>
                  <ExerciseThumb imagemUrl={e.imagemUrl} grupo={e.grupoMuscular} tamanho={48} raio={12} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={s.nomeEx} numberOfLines={2}>{e.nome}</Text>
                    <Text style={s.grupoEx}>{e.grupoMuscular}</Text>
                  </View>
                  <TouchableOpacity style={s.iconBtn} onPress={() => mover(i, -1)} disabled={i === 0}><Icon name="arrow-up" size={18} color={i === 0 ? theme.border : theme.muted} /></TouchableOpacity>
                  <TouchableOpacity style={s.iconBtn} onPress={() => mover(i, 1)} disabled={i === exercicios.length - 1}><Icon name="arrow-down" size={18} color={i === exercicios.length - 1 ? theme.border : theme.muted} /></TouchableOpacity>
                  <TouchableOpacity style={s.iconBtn} onPress={() => remover(e.chave)}><Icon name="trash-outline" size={18} color={theme.danger} /></TouchableOpacity>
                </View>
                <View style={s.campos}>
                  {[
                    ['series', 'Séries'],
                    ['repeticoes', ROTULO_UNIDADE[e.unidade] || 'Reps'],
                    ['carga', 'Carga (kg)'],
                    ['descansoSeg', 'Descanso (s)'],
                  ].map(([campo, rotulo]) => (
                    <View key={campo} style={s.campo}>
                      <Text style={s.campoLabel} numberOfLines={1}>{rotulo}</Text>
                      <TextInput
                        style={s.campoInput}
                        value={e[campo]}
                        onChangeText={(v) => mudar(e.chave, campo, v)}
                        keyboardType={campo === 'carga' ? 'decimal-pad' : 'number-pad'}
                        selectTextOnFocus
                        maxLength={5}
                      />
                    </View>
                  ))}
                </View>
              </Card>
            ))}

            <Button
              titulo="Adicionar exercícios"
              icone="add"
              variante="suave"
              onPress={() => navigation.navigate('EscolherExercicio', { jaNoTreino: exercicios.map((e) => e.codExercicio) })}
            />
            <Button titulo={treinoId ? 'Salvar alterações' : 'Salvar treino'} carregando={salvando} onPress={salvar} style={{ marginTop: 22 }} />
          </ScrollView>
        </TelaComTeclado>
      )}
    </Screen>
  );
}
