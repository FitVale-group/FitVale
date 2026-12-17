import React, { useRef, useState } from 'react';
import { Alert, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { Button, Screen, TelaComTeclado } from '../components/ui';
import Icon from '../components/Icon';
import { useEstilos, useTheme } from '../theme/ThemeContext';
import { login } from '../Services/authService';
import { ApiError, errorMessage } from '../Services/api';

/** Login: marca FitVale centralizada, dois campos, botão de tema (sol/lua) no canto. */
export default function Login({ navigation }) {
  const { theme, s } = useEstilos((t) => ({
    topo: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 24, paddingTop: 12 },
    botaoTema: { width: 44, height: 44, borderRadius: 22, backgroundColor: t.cardAlt, alignItems: 'center', justifyContent: 'center' },
    corpo: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 40 },
    titulo: { color: t.text, fontSize: 44, fontWeight: 'bold', textAlign: 'center' },
    destaque: { color: t.accent },
    sub: { color: t.muted, fontSize: 16, textAlign: 'center', marginTop: 8, marginBottom: 44 },
    label: { color: t.text, fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
    caixa: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.input, borderWidth: 1.5, borderColor: t.borderStrong, borderRadius: 14, paddingHorizontal: 16 },
    caixaErro: { borderColor: t.danger },
    input: { flex: 1, color: t.text, fontSize: 16, paddingVertical: 15 },
    erro: { color: t.danger, fontSize: 12, marginTop: 6 },
    espaco: { height: 18 },
    esqueci: { alignSelf: 'flex-end', paddingVertical: 8, marginTop: 6, marginBottom: 22 },
    esqueciTxt: { color: t.accent, fontWeight: 'bold', fontSize: 14 },
  }));
  const { mode, setMode } = useTheme();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [tentou, setTentou] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const campoSenha = useRef(null);

  const erroEmail = tentou && !email.trim();
  const erroSenha = tentou && !senha;

  async function entrar() {
    if (carregando) return;
    setTentou(true);
    if (!email.trim() || !senha) return;
    setCarregando(true);
    try {
      await login(email.trim(), senha);
      // reset: o botão "voltar" do celular não leva de volta ao login
      navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Main' }] }));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        Alert.alert('Erro ao entrar', 'Usuário ou senha incorretos.');
      } else if (error instanceof ApiError && error.status === 403) {
        Alert.alert('Acesso suspenso', `${error.message}`, [{ text: 'Entendi' }]);
      } else {
        Alert.alert('Erro', errorMessage(error));
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Screen>
      <StatusBar barStyle={mode === 'claro' ? 'dark-content' : 'light-content'} backgroundColor={theme.bg} />
      <TelaComTeclado>
        <View style={s.topo}>
          <TouchableOpacity style={s.botaoTema} onPress={() => setMode(mode === 'claro' ? 'escuro' : 'claro')} accessibilityLabel="Trocar tema">
            <Icon name={mode === 'claro' ? 'moon' : 'sunny'} size={20} color={theme.text} />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={s.corpo} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={s.titulo}>Fit<Text style={s.destaque}>Vale</Text></Text>
          <Text style={s.sub}>Faça login na sua conta</Text>

          <Text style={s.label}>Usuário</Text>
          <View style={[s.caixa, erroEmail && s.caixaErro]}>
            <TextInput
              style={s.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Seu usuário ou e-mail"
              placeholderTextColor={theme.muted}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => campoSenha.current?.focus()}
            />
          </View>
          {erroEmail ? <Text style={s.erro}>Digite seu usuário ou e-mail</Text> : null}

          <View style={s.espaco} />
          <Text style={s.label}>Senha</Text>
          <View style={[s.caixa, erroSenha && s.caixaErro]}>
            <TextInput
              ref={campoSenha}
              style={s.input}
              value={senha}
              onChangeText={setSenha}
              placeholder="Sua senha"
              placeholderTextColor={theme.muted}
              secureTextEntry={!verSenha}
              autoCapitalize="none"
              returnKeyType="go"
              onSubmitEditing={entrar}
            />
            <TouchableOpacity onPress={() => setVerSenha(!verSenha)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel={verSenha ? 'Ocultar senha' : 'Mostrar senha'}>
              <Icon name={verSenha ? 'eye-off-outline' : 'eye-outline'} size={22} color={theme.muted} />
            </TouchableOpacity>
          </View>
          {erroSenha ? <Text style={s.erro}>Digite sua senha</Text> : null}

          <TouchableOpacity style={s.esqueci} onPress={() => Alert.alert('Esqueceu a senha?', 'Procure a recepção da academia para redefinir a sua senha.')}>
            <Text style={s.esqueciTxt}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          <Button titulo="Entrar" carregando={carregando} onPress={entrar} />
        </ScrollView>
      </TelaComTeclado>
    </Screen>
  );
}
