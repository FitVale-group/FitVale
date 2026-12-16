import React from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Avatar, Button, EmptyState, ErroTela, Header, Loading, Screen } from '../../components/ui';
import TreinoCard from '../../components/TreinoCard';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import { getTreinosDoAluno } from '../../Services/treinoService';
import { abrirConversa } from '../../Services/chatService';
import { errorMessage } from '../../Services/api';

/** Treinos de um aluno: o instrutor cria, aplica um treino pronto ou edita (inclusive treinos de outros instrutores). */
export default function AlunoTreinos({ route, navigation }) {
  const { aluno } = route.params;
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    topo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    nome: { color: t.text, fontSize: 19, fontWeight: 'bold' },
    sub: { color: t.muted, fontSize: 13, marginTop: 2 },
    botoes: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  }));
  const { dados, erro, carregando, atualizando, recarregar } = useCarregar(() => getTreinosDoAluno(aluno.id));

  async function conversar() {
    try {
      const conversa = await abrirConversa(aluno.id);
      navigation.navigate('ChatConversa', { conversa });
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    }
  }

  return (
    <Screen>
      <Header titulo="Aluno" onVoltar={() => navigation.goBack()} />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView
          contentContainerStyle={s.corpo}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
        >
          <View style={s.topo}>
            <Avatar uri={dados.aluno.imagem} nome={dados.aluno.nome} tamanho={60} borda />
            <View style={{ marginLeft: 14, flex: 1 }}>
              <Text style={s.nome}>{dados.aluno.nome}</Text>
              <Text style={s.sub}>{dados.treinos.length} treino{dados.treinos.length === 1 ? '' : 's'} na conta</Text>
            </View>
          </View>

          <View style={s.botoes}>
            <Button titulo="Novo treino" icone="add" pequeno style={{ marginRight: 8, marginBottom: 8 }} onPress={() => navigation.navigate('TreinoEditor', { alunoId: aluno.id, alunoNome: dados.aluno.nome })} />
            <Button titulo="Treino pronto" icone="albums-outline" variante="suave" pequeno style={{ marginRight: 8, marginBottom: 8 }} onPress={() => navigation.navigate('Modelos', { alunoId: aluno.id })} />
            <Button titulo="Ficha" icone="document-text-outline" variante="suave" pequeno style={{ marginRight: 8, marginBottom: 8 }} onPress={() => navigation.navigate('FichaDetalhe', { alunoId: aluno.id })} />
            <Button titulo="Chat" icone="chatbubble-ellipses-outline" variante="suave" pequeno style={{ marginBottom: 8 }} onPress={conversar} />
          </View>

          {dados.treinos.length === 0 ? (
            <EmptyState icone="barbell-outline" titulo="Sem treinos ainda" texto="Monte um treino para este aluno ou aplique um treino pronto." />
          ) : (
            dados.treinos.map((t) => <TreinoCard key={t.id} treino={t} onPress={() => navigation.navigate('TreinoDetalhe', { id: t.id })} />)
          )}
        </ScrollView>
      )}
    </Screen>
  );
}
