import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Alert, Dimensions, Image, RefreshControl, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Badge, EmptyState, Stars } from '../components/ui';
import Icon from '../components/Icon';
import { useEstilos } from '../theme/ThemeContext';
import useCarregar from '../hooks/useCarregar';
import useSessao from '../hooks/useSessao';
import usePerfil from '../hooks/usePerfil';
import { getInstrutores } from '../Services/usuarioService';
import { getModelos } from '../Services/treinoService';
import { getFeedbacksPublicos } from '../Services/feedbackService';
import { abrirConversa, getNaoLidas } from '../Services/chatService';
import { errorMessage } from '../Services/api';
import { nomeCurto, tempoRelativo } from '../utils/format';
import inicialImage from '../../assets/inicialImage.png';

const { height, width } = Dimensions.get('window');

/** Tela inicial (aluno e instrutor): instrutores, treinos pré-montados e comentários reais dos alunos. */
export default function Home({ navigation }) {
  const { theme, s } = useEstilos(criarEstilos);
  const sessao = useSessao();
  const insets = useSafeAreaInsets();
  const { perfil } = usePerfil();
  const [naoLidas, setNaoLidas] = useState(0);
  useFocusEffect(useCallback(() => {
    let vivo = true;
    const buscar = () => getNaoLidas().then((r) => vivo && setNaoLidas(r.total)).catch(() => {});
    buscar();
    const timer = setInterval(buscar, 15000);
    return () => { vivo = false; clearInterval(timer); };
  }, []));

  const { dados, atualizando, recarregar } = useCarregar(async () => {
    // Cada bloco carrega sozinho: se um falhar, os outros continuam aparecendo.
    const [instrutores, modelos, feedbacks] = await Promise.all([
      getInstrutores().catch(() => []),
      getModelos().catch(() => []),
      getFeedbacksPublicos().catch(() => []),
    ]);
    return { instrutores, modelos, feedbacks };
  });

  const instrutores = dados?.instrutores ?? [];
  const modelos = dados?.modelos ?? [];
  const feedbacks = dados?.feedbacks ?? [];
  const ehInstrutor = sessao?.userType === 'instrutor';

  async function conversarCom(instrutor) {
    if (instrutor.id === sessao?.userId) return;
    try {
      const conversa = await abrirConversa(instrutor.id);
      navigation.navigate('ChatConversa', { conversa });
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle={theme.statusBar === 'light' ? 'light-content' : 'dark-content'} backgroundColor={theme.surface} />
      {/* ================= NAVBAR ================= */}
      <View style={[s.navbar, { paddingTop: insets.top + 8 }]}>
        <View style={s.navMarca}>
          <Text style={s.navNome}>Fit<Text style={s.highlight}>Vale</Text></Text>
        </View>
        <View style={s.navAcoes}>
          <TouchableOpacity style={s.navBotao} onPress={() => navigation.navigate('Chat')} accessibilityLabel="Notificações">
            <Icon name="notifications-outline" size={22} color={theme.text} />
            {naoLidas > 0 ? <View style={s.navSelo}><Text style={s.navSeloTxt}>{naoLidas > 9 ? '9+' : naoLidas}</Text></View> : null}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Perfil')} accessibilityLabel="Abrir o perfil">
            <Avatar uri={perfil?.imagem} nome={perfil?.nome || sessao?.userName || ''} tamanho={36} borda />
          </TouchableOpacity>
        </View>
      </View>
    <ScrollView
      style={{ backgroundColor: theme.bg }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
    >
      {/* ================= HERO ================= */}
      <View style={s.heroContainer}>
        <Image source={inicialImage} style={s.backgroundImage} />
        <View style={s.overlay} />
        <View style={s.content}>
          <Text style={s.smallText}>SUA EVOLUÇÃO COMEÇA AQUI</Text>
          <Text style={s.title}>
            Transforme seu <Text style={s.highlight}>corpo</Text> e {'\n'}sua <Text style={s.highlight}>mente</Text>
          </Text>
          <Text style={s.subtitle}>
            Treinos personalizados, instrutores qualificados e uma comunidade que te motiva a ir além.
          </Text>
          <View style={s.buttonContainer}>
            <TouchableOpacity style={s.primaryButton} onPress={() => navigation.navigate('Treinos')}>
              <Text style={s.primaryButtonText}>{ehInstrutor ? 'Ver Pedidos' : 'Meus Treinos'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.secondaryButton} onPress={() => navigation.navigate('Modelos')}>
              <Text style={s.secondaryButtonText}>Treinos Prontos</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* ================= INSTRUTORES ================= */}
      <View style={s.instrutoresSection}>
        <Text style={s.secaoTitulo}>
          Nossos <Text style={s.highlight}>Instrutores</Text>
        </Text>
        <Text style={s.secaoSubtitulo}>Profissionais prontos para te guiar. Toque em um deles para conversar.</Text>

        {instrutores.length === 0 ? (
          <Text style={s.vazio}>Nenhum instrutor cadastrado ainda.</Text>
        ) : (
          <View style={s.cardsContainer}>
            {instrutores.map((item) => (
              <TouchableOpacity key={item.id} style={s.card} activeOpacity={0.8} onPress={() => conversarCom(item)}>
                <View style={{ marginBottom: 15 }}>
                  <Avatar uri={item.imagem} nome={item.nome} tamanho={70} borda />
                </View>
                <Text style={s.nomeInstrutor} numberOfLines={1}>{nomeCurto(item.nome)}</Text>
                <Text style={s.especialidade}>Instrutor FitVale</Text>
                {item.id === sessao?.userId ? (
                  <Badge titulo="Você" tom="neutro" />
                ) : (
                  <View style={s.statusDisponivel}>
                    <Text style={s.statusTextDisponivel}>Conversar</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* ================= TREINOS PRÉ-MONTADOS ================= */}
      <View style={s.treinosSection}>
        <Text style={s.secaoTitulo}>
          Treinos <Text style={s.highlight}>Pré-Montados</Text>
        </Text>
        <Text style={s.secaoSubtitulo}>
          Treinos prontos, com exercícios, séries e repetições. Escolha um e salve na sua conta para começar hoje.
        </Text>

        {modelos.length === 0 ? (
          <Text style={s.vazio}>Os treinos prontos aparecem aqui assim que a academia cadastrar.</Text>
        ) : (
          <View style={s.treinosGrid}>
            {modelos.map((m) => (
              <TouchableOpacity key={m.id} style={s.treinoCard} onPress={() => navigation.navigate('ModeloDetalhe', { id: m.id })}>
                <View style={s.badgeNivel}>
                  <Text style={s.badgeText}>{m.nivel}</Text>
                </View>
                <Text style={s.treinoTitulo}>{m.nome}</Text>
                <Text style={s.treinoDescricao} numberOfLines={3}>{m.descricao}</Text>
                <View style={s.treinoInfoRow}>
                  <View style={s.infoItem}>
                    <Icon name="time-outline" size={14} color={theme.accent} />
                    <Text style={s.infoText}>{m.duracaoMin} min</Text>
                  </View>
                  <View style={s.infoItem}>
                    <Icon name="flame-outline" size={14} color={theme.accent} />
                    <Text style={s.infoText}>{m.kcal} kcal</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* ================= COMENTÁRIOS DOS ALUNOS ================= */}
      <View style={s.depoimentosSection}>
        <Text style={s.depoimentosTitulo}>
          O que nossos <Text style={s.highlight}>alunos</Text> dizem
        </Text>
        <Text style={s.depoimentosSubtitulo}>Comentários reais, publicados com a permissão de cada aluno.</Text>

        {feedbacks.length === 0 ? (
          <EmptyState
            icone="chatbubble-ellipses-outline"
            titulo="Ainda não há comentários"
            texto="Quando um aluno avaliar a academia e autorizar a exibição, o comentário aparece aqui."
            acao={sessao?.userType === 'aluno' ? 'Avaliar a FitVale' : undefined}
            onAcao={() => navigation.navigate('Feedback')}
          />
        ) : (
          feedbacks.map((item) => (
            <View key={item.id} style={s.depoimentoCard}>
              <View style={{ marginBottom: 12 }}>
                <Stars valor={item.estrelas} tamanho={18} />
              </View>
              <Text style={s.aspas}>”</Text>
              <Text style={s.depoimentoTexto}>"{item.mensagem}"</Text>
              <View style={s.depoimentoFooter}>
                <Text style={s.depoimentoNome}>{item.nome}</Text>
                <Text style={s.depoimentoTempo}>{tempoRelativo(item.criadoEm)}</Text>
              </View>
            </View>
          ))
        )}
        {sessao?.userType === 'aluno' && feedbacks.length > 0 ? (
          <TouchableOpacity style={s.linkAvaliar} onPress={() => navigation.navigate('Feedback')}>
            <Text style={s.linkAvaliarTexto}>Deixe sua avaliação</Text>
            <Icon name="arrow-forward" size={16} color={theme.accent} />
          </TouchableOpacity>
        ) : null}
      </View>
    </ScrollView>
    </View>
  );
}

// Mesma aparência da Home original; só as cores agora vêm do tema (escuro e claro).
const criarEstilos = (t) => ({
  navbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: t.surface, paddingHorizontal: 20, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: t.border },
  navMarca: { flexDirection: 'row', alignItems: 'center' },
  navSelo: { position: 'absolute', top: -2, right: -2, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: t.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 2, borderColor: t.surface },
  navSeloTxt: { color: '#fff', fontSize: 9, fontWeight: 'bold' },
  navNome: { color: t.text, fontSize: 20, fontWeight: 'bold' },
  navAcoes: { flexDirection: 'row', alignItems: 'center' },
  navBotao: { width: 38, height: 38, borderRadius: 19, backgroundColor: t.cardAlt, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  heroContainer: { width: '100%', height: height * 0.7, justifyContent: 'center', alignItems: 'center' },
  backgroundImage: { position: 'absolute', width: '100%', height: '100%', resizeMode: 'cover' },
  overlay: { position: 'absolute', width: '100%', height: '100%', backgroundColor: 'rgba(15, 0, 40, 0.75)' },
  content: { paddingHorizontal: 30, alignItems: 'center', justifyContent: 'center' },
  smallText: { color: '#a78bfa', fontSize: 13, fontWeight: '700', letterSpacing: 2, marginBottom: 15 },
  title: { color: '#FFFFFF', fontSize: 36, fontWeight: 'bold', textAlign: 'center', lineHeight: 44 },
  highlight: { color: t.mode === 'escuro' ? '#7c3aed' : t.primary, fontWeight: 'bold' },
  subtitle: { color: '#D1D1D1', fontSize: 16, textAlign: 'center', marginTop: 18, marginBottom: 35, lineHeight: 24 },
  buttonContainer: { flexDirection: 'row', marginTop: 10 },
  primaryButton: { backgroundColor: '#7c3aed', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14, marginRight: 15 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  secondaryButton: { borderWidth: 1.5, borderColor: '#7c3aed', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14 },
  secondaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },

  instrutoresSection: { backgroundColor: t.surface, paddingTop: 50, paddingBottom: 40, paddingHorizontal: 20 },
  secaoTitulo: { color: t.text, fontSize: 28, fontWeight: 'bold', marginBottom: 10 },
  secaoSubtitulo: { color: t.muted, fontSize: 15, marginBottom: 30, lineHeight: 21 },
  vazio: { color: t.muted, fontSize: 14, paddingVertical: 10 },
  cardsContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: {
    width: (width - 52) / 2, backgroundColor: t.cardAlt, borderRadius: 18, padding: 20, marginBottom: 20,
    alignItems: 'center', borderWidth: 1, borderColor: t.borderStrong,
  },
  nomeInstrutor: { color: t.text, fontSize: 16, fontWeight: 'bold' },
  especialidade: { color: t.muted, fontSize: 13, marginBottom: 10, marginTop: 2, textAlign: 'center' },
  statusDisponivel: { backgroundColor: t.successSoft, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  statusTextDisponivel: { color: t.success, fontSize: 12, fontWeight: '600' },

  treinosSection: { backgroundColor: t.bg, paddingTop: 50, paddingBottom: 40, paddingHorizontal: 20 },
  treinosGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  treinoCard: {
    width: (width - 52) / 2, backgroundColor: t.card, borderRadius: 18, padding: 18, marginBottom: 20,
    borderWidth: 1, borderColor: t.border,
  },
  badgeNivel: { alignSelf: 'flex-end', backgroundColor: t.primarySoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 10 },
  badgeText: { color: t.accent, fontSize: 12, fontWeight: '600' },
  treinoTitulo: { color: t.text, fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  treinoDescricao: { color: t.muted, fontSize: 13, marginBottom: 15 },
  treinoInfoRow: { flexDirection: 'row', flexWrap: 'wrap' },
  infoItem: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
  infoText: { color: t.accent, fontSize: 13, fontWeight: '500', marginLeft: 4 },

  depoimentosSection: { backgroundColor: t.bg, paddingTop: 20, paddingBottom: 50, paddingHorizontal: 20 },
  depoimentosTitulo: { color: t.text, fontSize: 30, fontWeight: 'bold', marginBottom: 10 },
  depoimentosSubtitulo: { color: t.muted, fontSize: 16, marginBottom: 30 },
  depoimentoCard: {
    backgroundColor: t.surface, borderRadius: 18, padding: 22, marginBottom: 20,
    borderWidth: 1, borderColor: t.border,
  },
  aspas: { position: 'absolute', right: 18, top: 12, fontSize: 28, color: t.primary, opacity: 0.5 },
  depoimentoTexto: { color: t.textSoft, fontSize: 15, lineHeight: 22, marginBottom: 25 },
  depoimentoFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  depoimentoNome: { color: t.text, fontSize: 15, fontWeight: 'bold' },
  depoimentoTempo: { color: t.muted, fontSize: 13 },
  linkAvaliar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  linkAvaliarTexto: { color: t.accent, fontWeight: '700', marginRight: 6 },
});
