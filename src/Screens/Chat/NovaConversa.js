import React from 'react';
import { Alert, SectionList, Text, TouchableOpacity, View } from 'react-native';
import { Avatar, ErroTela, Header, Loading, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import useSessao from '../../hooks/useSessao';
import { abrirConversa } from '../../Services/chatService';
import { getInstrutores } from '../../Services/usuarioService';
import { getAlunos } from '../../Services/treinoService';
import { errorMessage } from '../../Services/api';

/** Escolher com quem conversar: FitVale (administração), instrutores e, para instrutores, alunos. */
export default function NovaConversa({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    secao: { color: t.muted, fontSize: 13, fontWeight: '700', letterSpacing: 1, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 6 },
    linha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 20 },
    nome: { color: t.text, fontSize: 16, fontWeight: '600' },
    sub: { color: t.muted, fontSize: 13, marginTop: 2 },
    sistema: { width: 48, height: 48, borderRadius: 24, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center' },
  }));
  const sessao = useSessao();
  const ehInstrutor = sessao?.userType === 'instrutor';

  const { dados, erro, carregando, recarregar } = useCarregar(async () => {
    const [instrutores, alunos] = await Promise.all([getInstrutores(), ehInstrutor ? getAlunos() : Promise.resolve([])]);
    return { instrutores, alunos };
  });

  async function abrir(usuarioId) {
    try {
      const conversa = await abrirConversa(usuarioId);
      navigation.replace('ChatConversa', { conversa });
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    }
  }

  const secoes = [
    { titulo: 'ATENDIMENTO', data: [{ id: 0, nome: 'FitVale', sub: 'Dúvidas, reclamações e avisos da academia', sistema: true }] },
    {
      titulo: 'INSTRUTORES',
      data: (dados?.instrutores ?? []).filter((i) => i.id !== sessao?.userId).map((i) => ({ ...i, sub: 'Instrutor' })),
    },
    ...(ehInstrutor ? [{ titulo: 'ALUNOS', data: (dados?.alunos ?? []).map((a) => ({ ...a, sub: 'Aluno' })) }] : []),
  ].filter((sec) => sec.data.length > 0);

  return (
    <Screen>
      <Header titulo="Nova conversa" subtitulo="Escolha com quem você quer falar" onVoltar={() => navigation.goBack()} />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <SectionList
          sections={secoes}
          keyExtractor={(i) => String(i.id)}
          renderSectionHeader={({ section }) => <Text style={s.secao}>{section.titulo}</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={s.linha} onPress={() => abrir(item.id)} activeOpacity={0.7}>
              {item.sistema ? (
                <View style={s.sistema}><Icon name="shield-checkmark-outline" size={24} color={theme.accent} /></View>
              ) : (
                <Avatar uri={item.imagem} nome={item.nome} tamanho={48} />
              )}
              <View style={{ marginLeft: 14, flex: 1 }}>
                <Text style={s.nome}>{item.nome}</Text>
                <Text style={s.sub}>{item.sub}</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={theme.muted} />
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingBottom: 30 }}
        />
      )}
    </Screen>
  );
}
