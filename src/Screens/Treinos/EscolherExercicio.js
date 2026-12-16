import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button, Chip, ErroTela, Header, Loading, Screen } from '../../components/ui';
import ExerciseThumb from '../../components/ExerciseThumb';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import { getExercicios } from '../../Services/treinoService';

/** Catálogo de exercícios com busca e filtro por grupo muscular. Pode marcar vários de uma vez. */
export default function EscolherExercicio({ route, navigation }) {
  const jaNoTreino = route.params?.jaNoTreino ?? [];
  const { theme, s } = useEstilos((t) => ({
    busca: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: 14, marginHorizontal: 20, paddingHorizontal: 12 },
    input: { flex: 1, color: t.text, fontSize: 16, paddingVertical: 11, marginLeft: 8 },
    grupos: { paddingHorizontal: 20, paddingVertical: 12 },
    linha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 20 },
    nome: { color: t.text, fontSize: 16, fontWeight: '600' },
    sub: { color: t.muted, fontSize: 12, marginTop: 2 },
    desc: { color: t.muted, fontSize: 12, marginTop: 3, lineHeight: 16 },
    marca: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: t.borderStrong, alignItems: 'center', justifyContent: 'center' },
    marcaOn: { backgroundColor: t.primary, borderColor: t.primary },
    rodape: { padding: 16, borderTopWidth: 1, borderTopColor: t.border, backgroundColor: t.surface },
    vazio: { color: t.muted, textAlign: 'center', padding: 30 },
  }));
  const { dados, erro, carregando, recarregar } = useCarregar(getExercicios);
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState('Todos');
  const [marcados, setMarcados] = useState([]);

  const grupos = useMemo(() => ['Todos', ...Array.from(new Set((dados ?? []).map((e) => e.grupoMuscular).filter(Boolean)))], [dados]);
  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return (dados ?? []).filter(
      (e) => (grupo === 'Todos' || e.grupoMuscular === grupo) && (!termo || e.nome.toLowerCase().includes(termo))
    );
  }, [dados, busca, grupo]);

  const alternar = (id) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  function confirmar() {
    const escolhidos = (dados ?? []).filter((e) => marcados.includes(e.id));
    // devolve a escolha para a tela do editor, que continua aberta por baixo
    navigation.navigate({ name: 'TreinoEditor', params: { escolhidos, escolhaId: Date.now() }, merge: true });
  }

  return (
    <Screen>
      <Header titulo="Escolher exercícios" subtitulo="Toque para marcar um ou mais" onVoltar={() => navigation.goBack()} />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <>
          <View style={s.busca}>
            <Icon name="search" size={18} color={theme.muted} />
            <TextInput style={s.input} placeholder="Buscar exercício" placeholderTextColor={theme.muted} value={busca} onChangeText={setBusca} />
            {busca ? (
              <TouchableOpacity onPress={() => setBusca('')}><Icon name="close-circle" size={18} color={theme.muted} /></TouchableOpacity>
            ) : null}
          </View>
          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.grupos}>
              {grupos.map((g) => <Chip key={g} titulo={g} ativo={grupo === g} onPress={() => setGrupo(g)} />)}
            </ScrollView>
          </View>
          <FlatList
            data={lista}
            keyExtractor={(e) => String(e.id)}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={s.vazio}>Nenhum exercício encontrado.</Text>}
            renderItem={({ item }) => {
              const marcado = marcados.includes(item.id);
              const repetido = jaNoTreino.includes(item.id);
              return (
                <TouchableOpacity style={s.linha} onPress={() => alternar(item.id)} activeOpacity={0.7}>
                  <ExerciseThumb imagemUrl={item.imagemUrl} grupo={item.grupoMuscular} tamanho={58} />
                  <View style={{ flex: 1, marginLeft: 14, marginRight: 10 }}>
                    <Text style={s.nome}>{item.nome}</Text>
                    <Text style={s.sub}>{item.grupoMuscular}{item.equipamento ? ` · ${item.equipamento}` : ''}{repetido ? ' · já está no treino' : ''}</Text>
                    {item.descricao ? <Text style={s.desc} numberOfLines={2}>{item.descricao}</Text> : null}
                  </View>
                  <TouchableOpacity onPress={() => navigation.navigate('ExercicioDetalhe', { id: item.id })} hitSlop={{ top: 10, bottom: 10, left: 10, right: 6 }} style={{ marginRight: 12 }} accessibilityLabel="Ver como fazer">
                    <Icon name="information-circle-outline" size={24} color={theme.accent} />
                  </TouchableOpacity>
                  <View style={[s.marca, marcado && s.marcaOn]}>
                    {marcado ? <Icon name="checkmark" size={16} color="#fff" /> : null}
                  </View>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
          <View style={s.rodape}>
            <Button
              titulo={marcados.length ? `Adicionar ${marcados.length} exercício${marcados.length > 1 ? 's' : ''}` : 'Selecione um exercício'}
              desabilitado={marcados.length === 0}
              onPress={confirmar}
            />
          </View>
        </>
      )}
    </Screen>
  );
}
