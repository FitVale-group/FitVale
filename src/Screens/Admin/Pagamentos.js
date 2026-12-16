import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Keyboard, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar, Badge, Button, Chip, EmptyState, ErroTela, Header, Loading, Screen, TelaComTeclado } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import { confirmarPagamento, consultarCodigo, getAlunosAdmin } from '../../Services/pagamentoService';
import { errorMessage } from '../../Services/api';
import { formatarData } from '../../utils/format';

const FILTROS = [['', 'Todos'], ['pendente', 'Pendentes'], ['vencido', 'Vencidos'], ['pago', 'Pagos']];
const TOM = { pago: 'sucesso', pendente: 'aviso', vencido: 'perigo' };
const ROTULO = { pago: 'Pago', pendente: 'Pendente', vencido: 'Vencido' };

/**
 * Administração: recebe o pagamento pelo código do dia (que o aluno vê no app dele; o admin não vê esse código)
 * e acompanha a situação de todos os alunos.
 */
export default function Pagamentos() {
  const { theme, s } = useEstilos((t) => ({
    receber: { backgroundColor: t.card, borderRadius: 18, borderWidth: 1, borderColor: t.border, padding: 16, marginHorizontal: 20, marginBottom: 6 },
    recTitulo: { color: t.text, fontSize: 16, fontWeight: 'bold' },
    recSub: { color: t.muted, fontSize: 13, marginTop: 3, marginBottom: 12, lineHeight: 18 },
    linhaCodigo: { flexDirection: 'row', alignItems: 'center' },
    codigoInput: { flex: 1, backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: 14, color: t.text, fontSize: 24, fontWeight: 'bold', letterSpacing: 6, textAlign: 'center', paddingVertical: 10, marginRight: 10 },
    achado: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.primarySoft, borderRadius: 14, padding: 12, marginTop: 14 },
    achadoNome: { color: t.text, fontSize: 16, fontWeight: 'bold' },
    achadoSub: { color: t.muted, fontSize: 12, marginTop: 2 },
    busca: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: 14, marginHorizontal: 20, paddingHorizontal: 12, marginTop: 14 },
    input: { flex: 1, color: t.text, fontSize: 16, paddingVertical: 11, marginLeft: 8 },
    filtros: { paddingHorizontal: 20, paddingVertical: 12 },
    card: { backgroundColor: t.card, borderRadius: 16, borderWidth: 1, borderColor: t.border, padding: 14, marginHorizontal: 20, marginBottom: 10 },
    topo: { flexDirection: 'row', alignItems: 'center' },
    nome: { color: t.text, fontSize: 16, fontWeight: 'bold' },
    datas: { color: t.muted, fontSize: 12, marginTop: 10, lineHeight: 18 },
  }));
  const [codigo, setCodigo] = useState('');
  const [achado, setAchado] = useState(null);
  const [consultando, setConsultando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  const [filtro, setFiltro] = useState('');
  const [busca, setBusca] = useState('');
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState(null);
  const [atualizando, setAtualizando] = useState(false);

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

  function mudarCodigo(texto) {
    setCodigo(texto.replace(/\D/g, '').slice(0, 6));
    setAchado(null);
  }

  async function consultar() {
    Keyboard.dismiss();
    if (codigo.length !== 6) return Alert.alert('Código incompleto', 'O código tem 6 números. Peça para o aluno abrir a aba Mensalidade.');
    setConsultando(true);
    try {
      setAchado(await consultarCodigo(codigo));
    } catch (e) {
      setAchado(null);
      Alert.alert('Código não encontrado', errorMessage(e));
    } finally {
      setConsultando(false);
    }
  }

  async function confirmar() {
    setConfirmando(true);
    try {
      await confirmarPagamento(codigo);
      Alert.alert('Pagamento confirmado', `A mensalidade de ${achado.nome} foi registrada.`);
      setCodigo('');
      setAchado(null);
      carregar();
    } catch (e) {
      Alert.alert('Não foi possível confirmar', errorMessage(e));
    } finally {
      setConfirmando(false);
    }
  }

  const cabecalho = (
    <>
      <Header titulo="Pagamentos" subtitulo="Confirme a mensalidade pelo código do aluno" />
      <View style={s.receber}>
        <Text style={s.recTitulo}>Receber pagamento</Text>
        <Text style={s.recSub}>Peça ao aluno o código que aparece na aba Mensalidade do aplicativo dele. O código muda todo dia.</Text>
        <View style={s.linhaCodigo}>
          <TextInput
            style={s.codigoInput}
            value={codigo}
            onChangeText={mudarCodigo}
            placeholder="000000"
            placeholderTextColor={theme.muted}
            keyboardType="number-pad"
            maxLength={6}
            returnKeyType="search"
            onSubmitEditing={consultar}
          />
          <Button titulo="Buscar" pequeno carregando={consultando} onPress={consultar} />
        </View>
        {achado ? (
          <>
            <View style={s.achado}>
              <Avatar uri={achado.imagem} nome={achado.nome} tamanho={44} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={s.achadoNome} numberOfLines={1}>{achado.nome}</Text>
                <Text style={s.achadoSub}>Último pagamento: {achado.pagamentoData ? formatarData(achado.pagamentoData) : 'nenhum'}</Text>
              </View>
              <Badge titulo={ROTULO[achado.statusPagamento]} tom={TOM[achado.statusPagamento]} />
            </View>
            <Button titulo="Confirmar pagamento" icone="checkmark-circle-outline" carregando={confirmando} onPress={confirmar} style={{ marginTop: 12 }} />
          </>
        ) : null}
      </View>

      <View style={s.busca}>
        <Icon name="search" size={18} color={theme.muted} />
        <TextInput style={s.input} placeholder="Buscar aluno pelo nome" placeholderTextColor={theme.muted} value={busca} onChangeText={setBusca} />
        {busca ? <TouchableOpacity onPress={() => setBusca('')}><Icon name="close-circle" size={18} color={theme.muted} /></TouchableOpacity> : null}
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filtros} keyboardShouldPersistTaps="handled">
          {FILTROS.map(([valor, titulo]) => <Chip key={titulo} titulo={titulo} ativo={filtro === valor} onPress={() => setFiltro(valor)} />)}
        </ScrollView>
      </View>
    </>
  );

  return (
    <Screen>
      <TelaComTeclado>
        {lista === null && !erro ? (
          <>{cabecalho}<Loading /></>
        ) : erro && lista === null ? (
          <>{cabecalho}<ErroTela erro={erro} onTentar={() => carregar()} /></>
        ) : (
          <FlatList
            data={lista}
            keyExtractor={(a) => String(a.id)}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={cabecalho}
            refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => carregar(true)} tintColor={theme.primary} colors={[theme.primary]} />}
            contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}
            ListEmptyComponent={<EmptyState icone="people-outline" titulo="Nenhum aluno encontrado" texto="Mude o filtro ou confira o nome digitado." />}
            renderItem={({ item: a }) => (
              <View style={s.card}>
                <View style={s.topo}>
                  <Avatar uri={a.imagem} nome={a.nome} tamanho={46} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={s.nome} numberOfLines={1}>{a.nome}</Text>
                  </View>
                  <Badge titulo={ROTULO[a.statusPagamento]} tom={TOM[a.statusPagamento]} />
                </View>
                <Text style={s.datas}>
                  Último pagamento: {a.pagamentoData ? formatarData(a.pagamentoData) : 'nenhum'}
                  {a.proximoVencimento ? `\nPróximo vencimento: ${formatarData(a.proximoVencimento)}` : ''}
                </Text>
              </View>
            )}
          />
        )}
      </TelaComTeclado>
    </Screen>
  );
}
