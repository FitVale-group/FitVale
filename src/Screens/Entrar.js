import React, { useRef, useState } from 'react';
import { Alert, Image, ScrollView, Text, TouchableOpacity } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { Button, Field, Screen, TelaComTeclado } from '../components/ui';
import { useEstilos } from '../theme/ThemeContext';
import { login } from '../Services/authService';
import { ApiError, errorMessage } from '../Services/api';
import logo from '../../assets/FitValeLogo.png';

export default function Login({ navigation }) {
  const { s } = useEstilos((t) => ({
    corpo: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 30 },
    logo: { width: 110, height: 110, resizeMode: 'contain', alignSelf: 'center' },
    titulo: { color: t.text, fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginTop: 8 },
    destaque: { color: t.accent },
    sub: { color: t.muted, fontSize: 15, textAlign: 'center', marginTop: 6, marginBottom: 30 },
    esqueci: { alignSelf: 'flex-end', paddingVertical: 4, marginBottom: 20, marginTop: -4 },
    esqueciTxt: { color: t.accent, fontWeight: '600', fontSize: 14 },
  }));
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const campoSenha = useRef(null);

  async function entrar() {
    if (carregando) return;
    if (!email.trim() || !senha) return Alert.alert('Atenção', 'Informe seu usuário e sua senha.');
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
      <TelaComTeclado>
        <ScrollView contentContainerStyle={s.corpo} keyboardShouldPersistTaps="handled">
          <Image source={logo} style={s.logo} />
          <Text style={s.titulo}>Fit<Text style={s.destaque}>Vale</Text></Text>
          <Text style={s.sub}>Faça login na sua conta</Text>

          <Field label="Usuário" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} placeholder="Seu usuário ou e-mail" returnKeyType="next" onSubmitEditing={() => campoSenha.current?.focus()} />
          <Field label="Senha" ref={campoSenha} value={senha} onChangeText={setSenha} secureTextEntry autoCapitalize="none" placeholder="Sua senha" returnKeyType="go" onSubmitEditing={entrar} />

          <TouchableOpacity style={s.esqueci} onPress={() => Alert.alert('Esqueceu a senha?', 'Procure a recepção da academia para redefinir a sua senha.')}>
            <Text style={s.esqueciTxt}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          <Button titulo="Entrar" carregando={carregando} onPress={entrar} />
        </ScrollView>
      </TelaComTeclado>
    </Screen>
  );
}
