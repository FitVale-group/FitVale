import React, { useState } from 'react';
import { FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Avatar, Badge, EmptyState, ErroTela, Header, Loading, Screen, Segmented } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import useSessao from '../../hooks/useSessao';
import { getSolicitacoes } from '../../Services/fichaService';
import { getAlunos } from '../../Services/treinoService';
import { formatarData } from '../../utils/format';

const STATUS = {
  aberta: ['Aberto', 'aviso'],
  em_atendimento: ['Em atendimento', 'primario'],
  atendida: ['Atendido', 'sucesso'],
};

/** Aba "Treinos" do instrutor: pedidos de treino dos alunos e a lista de alunos. */
export default function Painel({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    linha: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.card, borderRadius: 16, borderWidth: 1, borderColor: t.border, padding: 14, marginHorizontal: 20, marginBottom: 10 },
    nome: { color: t.text, fontSize: 16, fontWeight: 'bold' },
    sub: { color: t.muted, fontSize: 13, marginTop: 2 },
    busca: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: 14, marginHorizontal: 20, marginBottom: 12, paddingHorizontal: 12 },
    input: { flex: 1, color: t.text, fontSize: 16, paddingVertical: 11, marginLeft: 8 },
    pref: { color: t.accent, fontSize: 12, fontWeight: '700', marginTop: 4 },
  }));
  const sessao = useSessao();
  const [aba, setAba] = useState('pedidos');
  const [busca, setBusca] = useState('');

  const { dados, erro, carregando, atualizando, recarregar } = useCarregar(async () => {
    const [pedidos, alunos] = await Promise.all([getSolicitacoes(), getAlunos()]);
    return { pedidos, alunos };
  });

  const abertos = (dados?.pedidos ?? []).filter((p) => p.status === 'aberta').length;
  const alunos = (dados?.alunos ?? []).filter((a) => !busca.trim() || a.nome.toLowerCase().includes(busca.trim().toLowerCase()));
  const lista = aba === 'pedidos' ? dados?.pedidos ?? [] : alunos;

  function renderPedido(p) {
    const [rotulo, tom] = STATUS[p.status];
    const meu = p.instrutorId && p.instrutorId === sessao?.userId;
    return (
      <TouchableOpacity style={s.linha} activeOpacity={0.8} onPress={() => navigation.navigate('FichaDetalhe', { alunoId: p.alunoId, nome: p.nome })}>
        <Avatar uri={p.imagem} nome={p.nome} tamanho={50} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.nome} numberOfLines={1}>{p.nome}</Text>
          <Text style={s.sub} numberOfLines={1}>{p.objetivos} · {formatarData(p.dataEmissao)}</Text>
          {p.preferidoId === sessao?.userId && p.status === 'aberta' ? <Text style={s.pref}>Pediu por você</Text> : null}
          {p.status === 'em_atendimento' ? <Text style={s.sub}>{meu ? 'Com você' : `Com ${p.instrutorNome?.split(' ')[0]}`}</Text> : null}
        </View>
        <Badge titulo={rotulo} tom={tom} />
      </TouchableOpacity>
    );
  }

  function renderAluno(a) {
    return (
      <TouchableOpacity style={s.linha} activeOpacity={0.8} onPress={() => navigation.navigate('AlunoTreinos', { aluno: a })}>
        <Avatar uri={a.imagem} nome={a.nome} tamanho={50} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.nome} numberOfLines={1}>{a.nome}</Text>
          <Text style={s.sub}>{a.totalTreinos} treino{a.totalTreinos === 1 ? '' : 's'}</Text>
        </View>
        <Icon name="chevron-forward" size={18} color={theme.muted} />
      </TouchableOpacity>
    );
  }

  return (
    <Screen>
      <Header titulo="Treinos" subtitulo={abertos ? `${abertos} pedido${abertos > 1 ? 's' : ''} aguardando um instrutor` : 'Pedidos e alunos'} />
      <Segmented
        valor={aba}
        onChange={setAba}
        opcoes={[{ valor: 'pedidos', titulo: `Pedidos${abertos ? ` (${abertos})` : ''}` }, { valor: 'alunos', titulo: 'Alunos' }]}
      />
      {aba === 'alunos' ? (
        <View style={s.busca}>
          <Icon name="search" size={18} color={theme.muted} />
          <TextInput style={s.input} placeholder="Buscar aluno" placeholderTextColor={theme.muted} value={busca} onChangeText={setBusca} />
        </View>
      ) : null}
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(i) => String(aba === 'pedidos' ? i.fichaId : i.id)}
          renderItem={({ item }) => (aba === 'pedidos' ? renderPedido(item) : renderAluno(item))}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
          contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}
          ListEmptyComponent={
            <EmptyState
              icone={aba === 'pedidos' ? 'document-text-outline' : 'people-outline'}
              titulo={aba === 'pedidos' ? 'Nenhum pedido de treino' : 'Nenhum aluno encontrado'}
              texto={aba === 'pedidos' ? 'Quando um aluno responder a ficha técnica, o pedido aparece aqui.' : undefined}
            />
          }
        />
      )}
    </Screen>
  );
}
