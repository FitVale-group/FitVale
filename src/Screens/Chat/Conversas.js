import React, { useCallback, useRef } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar, EmptyState, ErroTela, Header, Loading, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import useSessao from '../../hooks/useSessao';
import { getConversas } from '../../Services/chatService';
import { formatarDiaOuHora } from '../../utils/format';

const rotuloTipo = { instrutor: 'Instrutor', aluno: 'Aluno', sistema: 'Atendimento FitVale' };

/** Lista de conversas (aba Chat). A "FitVale" é o canal de avisos e reclamações com a administração. */
export default function Conversas({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    linha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 20 },
    corpo: { flex: 1, marginLeft: 14 },
    nome: { color: t.text, fontSize: 16, fontWeight: 'bold' },
    previa: { color: t.muted, fontSize: 14, marginTop: 3 },
    previaNova: { color: t.textSoft, fontWeight: '600' },
    hora: { color: t.muted, fontSize: 12 },
    selo: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, marginTop: 6 },
    seloTxt: { color: t.onPrimary, fontSize: 12, fontWeight: 'bold' },
    acao: { width: 42, height: 42, borderRadius: 21, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' },
    sep: { height: 1, backgroundColor: t.border, marginLeft: 82 },
  }));
  const sessao = useSessao();
  const ehAdmin = sessao?.userType === 'admin';
  const { dados, erro, carregando, atualizando, recarregar } = useCarregar(getConversas);

  // Atualiza a lista a cada poucos segundos enquanto a aba está aberta
  const recarregarRef = useRef(recarregar);
  recarregarRef.current = recarregar;
  useFocusEffect(
    useCallback(() => {
      const timer = setInterval(() => recarregarRef.current(), 8000);
      return () => clearInterval(timer);
    }, [])
  );

  const acao = (
    <TouchableOpacity
      style={s.acao}
      onPress={() => navigation.navigate(ehAdmin ? 'AdminAviso' : 'NovaConversa')}
      accessibilityLabel={ehAdmin ? 'Enviar aviso geral' : 'Nova conversa'}
    >
      <Icon name={ehAdmin ? 'megaphone-outline' : 'create-outline'} size={20} color={theme.onPrimary} />
    </TouchableOpacity>
  );

  function renderConversa({ item }) {
    const novas = item.naoLidas > 0;
    return (
      <TouchableOpacity style={s.linha} activeOpacity={0.7} onPress={() => navigation.navigate('ChatConversa', { conversa: item })}>
        <Avatar uri={item.contato.imagem} nome={item.contato.nome} tamanho={52} />
        <View style={s.corpo}>
          <Text style={s.nome} numberOfLines={1}>
            {item.contato.nome}
            {item.contato.tipo !== 'aluno' || ehAdmin ? <Text style={{ color: theme.muted, fontWeight: '400', fontSize: 13 }}>{`  ·  ${rotuloTipo[item.contato.tipo] || ''}`}</Text> : null}
          </Text>
          <Text style={[s.previa, novas && s.previaNova]} numberOfLines={1}>
            {item.ultimaMensagem || 'Toque para começar a conversa'}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={s.hora}>{formatarDiaOuHora(item.ultimaEm)}</Text>
          {novas ? (
            <View style={s.selo}><Text style={s.seloTxt}>{item.naoLidas}</Text></View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <Screen>
      <Header
        titulo="Conversas"
        subtitulo={ehAdmin ? 'Mensagens e reclamações dos usuários' : 'Instrutores e atendimento da FitVale'}
        direita={acao}
      />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <FlatList
          data={dados}
          keyExtractor={(c) => String(c.id)}
          renderItem={renderConversa}
          ItemSeparatorComponent={() => <View style={s.sep} />}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
          contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}
          ListEmptyComponent={
            <EmptyState
              icone="chatbubbles-outline"
              titulo={ehAdmin ? 'Nenhuma mensagem ainda' : 'Nenhuma conversa'}
              texto={ehAdmin ? 'Quando um aluno ou instrutor escrever para a FitVale, a conversa aparece aqui.' : 'Fale com um instrutor para tirar dúvidas.'}
              acao={ehAdmin ? undefined : 'Nova conversa'}
              onAcao={() => navigation.navigate('NovaConversa')}
            />
          }
          ListFooterComponent={
            !ehAdmin && dados && dados.length > 0 ? (
              <TouchableOpacity style={{ alignItems: 'center', padding: 22 }} onPress={() => navigation.navigate('NovaConversa')}>
                <Text style={{ color: theme.accent, fontWeight: '700' }}>Conversar com um instrutor</Text>
              </TouchableOpacity>
            ) : null
          }
        />
      )}
    </Screen>
  );
}
