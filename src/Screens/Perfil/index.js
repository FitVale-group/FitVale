import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { resetToLogin } from '../../Routes/navigationRef';
import { Avatar, Badge, Card, Divider, Header, ListRow, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import usePerfil from '../../hooks/usePerfil';
import { clearSession } from '../../Services/session';
import { enviarFotoPerfil } from '../../Services/usuarioService';
import { errorMessage } from '../../Services/api';
import { escolherFoto } from '../../utils/foto';

const TIPO = { aluno: 'Aluno', instrutor: 'Instrutor', admin: 'Administração' };

/** Perfil: dados, tema, ajuda e sair. Todas as opções abrem uma tela. */
export default function Perfil({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    topo: { alignItems: 'center', paddingVertical: 10 },
    camera: { position: 'absolute', right: -2, bottom: -2, width: 30, height: 30, borderRadius: 15, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: t.bg },
    nome: { color: t.text, fontSize: 21, fontWeight: 'bold', marginTop: 12 },
    email: { color: t.muted, fontSize: 14, marginTop: 2, marginBottom: 8 },
    secao: { color: t.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: 22, marginBottom: 8, marginLeft: 4 },
    versao: { color: t.muted, fontSize: 12, textAlign: 'center', marginTop: 22 },
  }));
  const { perfil, recarregar } = usePerfil();
  const [enviando, setEnviando] = useState(false);

  async function trocarFoto() {
    const uri = await escolherFoto({ aspecto: [1, 1] });
    if (!uri) return;
    setEnviando(true);
    try {
      await enviarFotoPerfil(uri);
      recarregar(); // mostra a foto nova
    } catch (e) {
      Alert.alert('Erro', errorMessage(e));
    } finally {
      setEnviando(false);
    }
  }

  function sair() {
    Alert.alert('Sair da conta', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await clearSession();
          resetToLogin();
        },
      },
    ]);
  }

  const ehAluno = perfil?.tipo === 'aluno';

  return (
    <Screen>
      <Header titulo="Perfil" />
      <ScrollView contentContainerStyle={s.corpo}>
        <View style={s.topo}>
          <TouchableOpacity onPress={trocarFoto} disabled={enviando} activeOpacity={0.8}>
            <Avatar uri={perfil?.imagem} nome={perfil?.nome} tamanho={96} borda />
            <View style={s.camera}><Icon name={enviando ? 'hourglass-outline' : 'camera'} size={15} color="#fff" /></View>
          </TouchableOpacity>
          <Text style={s.nome}>{perfil?.nome || ' '}</Text>
          <Text style={s.email}>{perfil ? `${perfil.email}` : ' '}</Text>
          {perfil ? <Badge titulo={TIPO[perfil.tipo]} /> : null}
        </View>

        <Text style={s.secao}>MINHA CONTA</Text>
        <Card style={{ paddingHorizontal: 0, paddingVertical: 4 }}>
          <ListRow icone="person-outline" titulo="Meus dados" subtitulo="Nome, telefone, endereço" onPress={() => navigation.navigate('MeusDados')} />
          <Divider />
          <ListRow icone="lock-closed-outline" titulo="Alterar senha" onPress={() => navigation.navigate('AlterarSenha')} />
        </Card>

        <Text style={s.secao}>APARÊNCIA</Text>
        <Card style={{ paddingHorizontal: 0, paddingVertical: 4 }}>
          <ListRow icone="color-palette-outline" titulo="Tema" subtitulo={theme.mode === 'escuro' ? 'Escuro' : 'Claro'} onPress={() => navigation.navigate('Temas')} />
        </Card>

        <Text style={s.secao}>SUPORTE</Text>
        <Card style={{ paddingHorizontal: 0, paddingVertical: 4 }}>
          <ListRow icone="help-circle-outline" titulo="Central de ajuda" subtitulo="Perguntas frequentes e atendimento" onPress={() => navigation.navigate('Ajuda')} />
          {ehAluno ? (
            <>
              <Divider />
              <ListRow icone="star-outline" titulo="Avaliar a FitVale" onPress={() => navigation.navigate('Feedback')} />
            </>
          ) : null}
          <Divider />
          <ListRow icone="information-circle-outline" titulo="Sobre o app" onPress={() => navigation.navigate('Sobre')} />
        </Card>

        <Card style={{ paddingHorizontal: 0, paddingVertical: 4, marginTop: 22 }}>
          <ListRow icone="log-out-outline" titulo="Sair da conta" perigo onPress={sair} direita={<View />} />
        </Card>
        <Text style={s.versao}>FitVale v2.0.0</Text>
      </ScrollView>
    </Screen>
  );
}
