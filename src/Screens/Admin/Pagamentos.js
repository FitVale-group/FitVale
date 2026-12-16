import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar, Badge, Button, Chip, EmptyState, ErroTela, Header, Loading, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import { confirmarPagamento, getAlunosAdmin } from '../../Services/pagamentoService';
import { errorMessage } from '../../Services/api';
import { formatarData } from '../../utils/format';

const FILTROS = [['', 'Todos'], ['pendente', 'Pendentes'], ['vencido', 'Vencidos'], ['pago', 'Pagos']];
const TOM = { pago: 'sucesso', pendente: 'aviso', vencido: 'perigo' };
const ROTULO = { pago: 'Pago', pendente: 'Pendente', vencido: 'Vencido' };

/** Administração: lista de alunos com a situação da mensalidade e o botão para dar o "ok" no pagamento. */
export default function Pagamentos() {
  const { theme, s } = useEstilos((t) => ({
    busca: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: 14, marginHorizontal: 20, paddingHorizontal: 12 },
    input: { flex: 1, color: t.text, fontSize: 16, paddingVertical: 11, marginLeft: 8 },
    filtros: { paddingHorizontal: 20, paddingVertical: 12 },
    card: { backgroundColor: t.card, borderRadius: 16, borderWidth: 1, borderColor: t.border, padding: 14, marginHorizontal: 20, marginBottom: 10 },
    topo: { flexDirection: 'row', alignItems: 'center' },
    nome: { color: t.text, fontSize: 16, fontWeight: 'bold' },
    codigo: { color: t.accent, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: 2 },
    datas: { color: t.muted, fontSize: 12, marginTop: 10, lineHeight: 18 },
  }));
  const [filtro, setFiltro] = useState('');
  const [busca, setBusca] = useState('');
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState(null);
  const [atualizando, setAtualizando] = useState(false);
  const [confirmando, setConfirmando] = useState(null);

  const carregar = useCallback(async (puxou = false) => {
    if (puxou) setAtualizando(true);
    try {
      setLista(await getAlunosAdmin({ status: filtro, busca: busca.trim() }));
      setErro(null);
    } catch (e) {
      setErro(e);
    } finally {
      setAtualizando(false);
    }
  }, [filtro, busca]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));
  // busca com pequena pausa enquanto digita
  useEffect(() => {
    const t = setTimeout(() => carregar(), 350);
    return () => clearTimeout(t);
  }, [busca]);

  function confirmar(aluno) {
    Alert.alert('Confirmar pagamento', `Confirmar que ${aluno.nome} (${aluno.codigo}) pagou a mensalidade?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          setConfirmando(aluno.id);
          try {
            await confirmarPagamento({ alunoId: aluno.id });
            await carregar();
          } catch (e) {
            Alert.alert('Não foi possível confirmar', errorMessage(e));
          } finally {
            setConfirmando(null);
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <Header titulo="Pagamentos" subtitulo="Busque pelo nome ou pelo código (ex.: FV0001)" />
      <View style={s.busca}>
        <Icon name="search" size={18} color={theme.muted} />
        <TextInput style={s.input} placeholder="Nome ou código do aluno" placeholderTextColor={theme.muted} value={busca} onChangeText={setBusca} autoCapitalize="characters" />
        {busca ? <TouchableOpacity onPress={() => setBusca('')}><Icon name="close-circle" size={18} color={theme.muted} /></TouchableOpacity> : null}
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filtros}>
          {FILTROS.map(([valor, titulo]) => <Chip key={titulo} titulo={titulo} ativo={filtro === valor} onPress={() => setFiltro(valor)} />)}
        </ScrollView>
      </View>

      {lista === null && !erro ? (
        <Loading />
      ) : erro && lista === null ? (
        <ErroTela erro={erro} onTentar={() => carregar()} />
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(a) => String(a.id)}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => carregar(true)} tintColor={theme.primary} colors={[theme.primary]} />}
          contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}
          ListEmptyComponent={<EmptyState icone="people-outline" titulo="Nenhum aluno encontrado" texto="Mude o filtro ou confira o código digitado." />}
          renderItem={({ item: a }) => (
            <View style={s.card}>
              <View style={s.topo}>
                <Avatar uri={a.imagem} nome={a.nome} tamanho={46} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={s.nome} numberOfLines={1}>{a.nome}</Text>
                  <Text style={s.codigo}>{a.codigo}</Text>
                </View>
                <Badge titulo={ROTULO[a.statusPagamento]} tom={TOM[a.statusPagamento]} />
              </View>
              <Text style={s.datas}>
                Último pagamento: {a.pagamentoData ? formatarData(a.pagamentoData) : 'nenhum'}
                {a.proximoVencimento ? `\nPróximo vencimento: ${formatarData(a.proximoVencimento)}` : ''}
              </Text>
              {a.statusPagamento !== 'pago' || a.diasDesdePagamento > 0 ? (
                <Button
                  titulo={a.statusPagamento === 'pago' ? 'Registrar novo pagamento' : 'Confirmar pagamento'}
                  icone="checkmark-circle-outline"
                  pequeno
                  variante={a.statusPagamento === 'pago' ? 'suave' : 'primario'}
                  carregando={confirmando === a.id}
                  onPress={() => confirmar(a)}
                  style={{ marginTop: 12 }}
                />
              ) : null}
            </View>
          )}
        />
      )}
    </Screen>
  );
}
