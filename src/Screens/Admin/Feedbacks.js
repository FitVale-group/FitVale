import React from 'react';
import { Alert, FlatList, RefreshControl, Text, View } from 'react-native';
import { Badge, Button, EmptyState, ErroTela, Header, Loading, Screen, Stars } from '../../components/ui';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import { definirFeedbackOculto, getFeedbacksAdmin } from '../../Services/feedbackService';
import { errorMessage } from '../../Services/api';
import { formatarData } from '../../utils/format';

/** Administração: todos os feedbacks (com o nome real) e o controle do que aparece na tela inicial. */
export default function Feedbacks({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    card: { backgroundColor: t.card, borderRadius: 16, borderWidth: 1, borderColor: t.border, padding: 16, marginHorizontal: 20, marginBottom: 12 },
    topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    nome: { color: t.text, fontSize: 15, fontWeight: 'bold' },
    data: { color: t.muted, fontSize: 12, marginTop: 2 },
    msg: { color: t.textSoft, fontSize: 14, lineHeight: 20, marginTop: 10 },
    selos: { flexDirection: 'row', marginTop: 12, alignItems: 'center' },
  }));
  const { dados, setDados, erro, carregando, atualizando, recarregar } = useCarregar(getFeedbacksAdmin);

  async function alternar(f) {
    try {
      await definirFeedbackOculto(f.id, !f.oculto);
      setDados((lista) => lista.map((x) => (x.id === f.id ? { ...x, oculto: !f.oculto } : x)));
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    }
  }

  return (
    <Screen>
      <Header titulo="Feedbacks" subtitulo="Só os autorizados pelo aluno podem aparecer na tela inicial" onVoltar={navigation.canGoBack() ? () => navigation.goBack() : undefined} />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <FlatList
          data={dados}
          keyExtractor={(f) => String(f.id)}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
          contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}
          ListEmptyComponent={<EmptyState icone="star-outline" titulo="Nenhum feedback ainda" />}
          renderItem={({ item: f }) => (
            <View style={s.card}>
              <View style={s.topo}>
                <View style={{ flex: 1 }}>
                  <Text style={s.nome}>{f.nome}</Text>
                  <Text style={s.data}>{formatarData(f.criadoEm)}</Text>
                </View>
                <Stars valor={f.estrelas} tamanho={16} />
              </View>
              <Text style={s.msg}>{f.mensagem}</Text>
              <View style={s.selos}>
                {f.permiteExibir ? (
                  f.oculto ? <Badge titulo="Escondido da tela inicial" tom="neutro" /> : <Badge titulo="Aparece na tela inicial" tom="sucesso" icone="eye-outline" />
                ) : (
                  <Badge titulo="Aluno não autorizou exibir" tom="neutro" icone="lock-closed-outline" />
                )}
              </View>
              {f.permiteExibir ? (
                <Button
                  titulo={f.oculto ? 'Mostrar na tela inicial' : 'Esconder da tela inicial'}
                  icone={f.oculto ? 'eye-outline' : 'eye-off-outline'}
                  variante="suave"
                  pequeno
                  onPress={() => alternar(f)}
                  style={{ marginTop: 12, alignSelf: 'flex-start' }}
                />
              ) : null}
            </View>
          )}
        />
      )}
    </Screen>
  );
}
