import React, { useState } from 'react';
import { Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styles from "./style";
import { login } from '../../Services/authService';
import { ApiError, errorMessage } from '../../Services/api';

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    if (carregando) return;
    if (!email.trim() || !senha) {
      Alert.alert('Atenção', 'Informe seu e-mail e sua senha.');
      return;
    }

    setCarregando(true);
    try {
      const usuario = await login(email.trim(), senha);

      // reset: o botão "voltar" do celular não leva de volta para a tela de login
      const destino = usuario.tipo === 'instrutor' ? 'WorkoutSolicitation' : 'Home';
      navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: destino }] }));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        Alert.alert('Erro ao Logar', 'Dados Incorretos', [{ text: 'OK' }], { cancelable: true });
      } else if (error instanceof ApiError && error.status === 403) {
        // mensalidade vencida
        Alert.alert('Ops! Seu acesso está temporariamente suspenso', `${error.message}\n\nObrigado por estar com a gente.`, [{ text: 'Entendi' }]);
      } else {
        Alert.alert('Erro', errorMessage(error));
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.layoutBack}>
        <View style={styles.layoutIconBack}>
          <TouchableOpacity style={styles.layoutButton}></TouchableOpacity>
        </View>
        <View style={styles.layoutTextBack}>
          <Text style={styles.textBack}>Faça login em sua conta</Text>
        </View>
        <View style={styles.layoutHome}>
          <TextInput
            style={styles.textInputEmail}
            placeholder="Insira seu e-mail"
            placeholderTextColor="#fff" // Cor do placeholder
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextInput
            style={styles.textInputSenha}
            secureTextEntry={true}
            placeholder="Insira sua senha"
            placeholderTextColor="#fff" // Cor do placeholder
            value={senha}
            onChangeText={setSenha}
          />
        </View>
        <Text style={styles.TextSenhaEsquece}>Esqueceu a senha?</Text>
        <View style={styles.layoutBotaoLogin}>
          <TouchableOpacity style={styles.BotaoLogin} onPress={entrar} disabled={carregando}>
            <Text style={styles.textLogin}>{carregando ? 'Entrando...' : 'Login'}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.buttonVerify}></View>
        <Text style={styles.TextLembre}>Lembrar-me</Text>
      </View>
    </View>
  );
}
