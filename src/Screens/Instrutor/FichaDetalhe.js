import React, { useState } from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Avatar, Badge, Button, Card, ErroTela, Header, Loading, Screen } from '../../components/ui';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import useSessao from '../../hooks/useSessao';
import { assumirFicha, getFichaDoAluno } from '../../Services/fichaService';
import { abrirConversa } from '../../Services/chatService';
import { errorMessage } from '../../Services/api';
import { calcularIdade, formatarData } from '../../utils/format';

const STATUS = { aberta: ['Aberto', 'aviso'], em_atendimento: ['Em atendimento', 'primario'], atendida: ['Atendido', 'sucesso'] };

/** Ficha técnica de um aluno: o instrutor assume o pedido, conversa e monta o treino. */
export default function FichaDetalhe({ route, navigation }) {
  const { alunoId } = route.params;
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    topo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    nome: { color: t.text, fontSize: 20, fontWeight: 'bold' },
    sub: { color: t.muted, fontSize: 13, marginTop: 3 },
    secao: { color: t.text, fontSize: 15, fontWeight: 'bold', marginBottom: 10 },
    linha: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.border },
    rotulo: { color: t.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
    valor: { color: t.text, fontSize: 15, marginTop: 3 },
    aviso: { color: t.textSoft, fontSize: 13, lineHeight: 19, marginTop: 14 },
  }));
  const sessao = useSessao();
  const { dados: ficha, erro, carregando, atualizando, recarregar } = useCarregar(() => getFichaDoAluno(alunoId));
  const [ocupado, setOcupado] = useState(false);

  async function conversar() {
    try {
      const conversa = await abrirConversa(alunoId);
      navigation.navigate('ChatConversa', { conversa });
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    }
  }

  async function assumir() {
    setOcupado(true);
    try {
      await assumirFicha(ficha.fichaId);
      await recarregar();
      Alert.alert('Pedido assumido', 'Abrimos o chat com o aluno e enviamos uma mensagem de boas-vindas. Agora é só montar o treino.');
    } catch (e) {
      Alert.alert('Não foi possível assumir', errorMessage(e));
      recarregar();
    } finally {
      setOcupado(false);
    }
  }

  const campos = ficha ? [
    ['Objetivo', ficha.objetivos], ['Dias de treino', ficha.diasTreino], ['Experiência', ficha.experiencia],
    ['Altura', ficha.altura && `${ficha.altura} cm`], ['Peso', ficha.peso && `${ficha.peso} kg`],
    ['Preferência', ficha.preferencia], ['Condicionamento', ficha.nivelCondicionamento], ['Rotina', ficha.habitos],
    ['Lesões / restrições', ficha.restricoes], ['Comentários', ficha.comentarios],
  ].filter(([, v]) => v) : [];

  const meu = ficha?.instrutor?.id === sessao?.userId;
  const [rotuloStatus, tomStatus] = ficha ? STATUS[ficha.status] : [];

  return (
    <Screen>
      <Header titulo="Ficha técnica" onVoltar={() => navigation.goBack()} />
      {carregando ? (
        <Loading />
      ) : erro && !ficha ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView
          contentContainerStyle={s.corpo}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
        >
          <View style={s.topo}>
            <Avatar uri={ficha.imagem} nome={ficha.nome} tamanho={64} borda />
            <View style={{ marginLeft: 14, flex: 1 }}>
              <Text style={s.nome}>{ficha.nome}</Text>
              <Text style={s.sub}>
                {calcularIdade(ficha.dataNasc) ? `${calcularIdade(ficha.dataNasc)} anos · ` : ''}pedido de {formatarData(ficha.dataEmissao)}
              </Text>
              <View style={{ marginTop: 6 }}><Badge titulo={rotuloStatus} tom={tomStatus} /></View>
            </View>
          </View>

          <Card>
            <Text style={s.secao}>Respostas do aluno</Text>
            {campos.map(([r, v], i) => (
              <View key={r} style={[s.linha, i === campos.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={s.rotulo}>{r}</Text>
                <Text style={s.valor}>{v}</Text>
              </View>
            ))}
          </Card>

          {ficha.status === 'aberta' ? (
            <>
              <Button titulo="Assumir pedido e abrir chat" icone="hand-right-outline" carregando={ocupado} onPress={assumir} style={{ marginTop: 18 }} />
              {ficha.preferidoNome ? <Text style={s.aviso}>O aluno pediu preferencialmente por {ficha.preferidoNome}.</Text> : null}
            </>
          ) : (
            <Text style={s.aviso}>
              {ficha.status === 'atendida'
                ? 'Este pedido já foi atendido. Você ainda pode editar os treinos do aluno ou montar outro.'
                : meu ? 'Você está cuidando deste pedido.' : `${ficha.instrutor?.nome} está cuidando deste pedido. Você também pode ajudar montando ou editando treinos.`}
            </Text>
          )}

          <Button titulo="Montar treino para o aluno" icone="barbell-outline" variante={ficha.status === 'aberta' ? 'suave' : 'primario'} style={{ marginTop: 12 }}
            onPress={() => navigation.navigate('TreinoEditor', { alunoId: ficha.alunoId, alunoNome: ficha.nome })} />
          <Button titulo="Usar um treino pronto" icone="albums-outline" variante="suave" style={{ marginTop: 10 }}
            onPress={() => navigation.navigate('Modelos', { alunoId: ficha.alunoId })} />
          <Button titulo="Ver treinos do aluno" icone="list-outline" variante="secundario" style={{ marginTop: 10 }}
            onPress={() => navigation.navigate('AlunoTreinos', { aluno: { id: ficha.alunoId, nome: ficha.nome, imagem: ficha.imagem } })} />
          <Button titulo="Conversar com o aluno" icone="chatbubble-ellipses-outline" variante="secundario" style={{ marginTop: 10 }} onPress={conversar} />
        </ScrollView>
      )}
    </Screen>
  );
}
