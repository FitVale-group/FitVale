import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import styles, { paletas } from './style';
import { useTheme } from '../../theme';
import { login } from '../../Services/authService';
import { ApiError, errorMessage } from '../../Services/api';

export default function Login({ navigation }) {
  const { mode, setMode } = useTheme();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroEmail, setErroEmail] = useState('');
  const [erroSenha, setErroSenha] = useState('');
  const [campoFocado, setCampoFocado] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const isDark = mode === 'escuro';
  const paleta = isDark ? paletas.escuro : paletas.claro;

  function alternarTema() {
    setMode(isDark ? 'claro' : 'escuro');
  }

  function esqueceuSenha() {
    Alert.alert(
      'Esqueceu a senha?',
      'Entre em contato com a administração da academia para redefinir sua senha.',
      [{ text: 'OK' }]
    );
  }

  async function entrar() {
    if (carregando) return;

    const emailLimpo = email.trim();
    const msgEmail = emailLimpo ? '' : 'Digite seu usuário ou e-mail';
    const msgSenha = senha ? '' : 'Digite sua senha';

    setErroEmail(msgEmail);
    setErroSenha(msgSenha);

    if (msgEmail || msgSenha) return;

    setCarregando(true);
    try {
      const usuario = await login(emailLimpo, senha);
      const destino = usuario.tipo === 'instrutor' ? 'WorkoutSolicitation' : 'Home';
      navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: destino }] }));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        Alert.alert('Erro ao Logar', 'Dados Incorretos', [{ text: 'OK' }], { cancelable: true });
      } else if (error instanceof ApiError && error.status === 403) {
        Alert.alert(
          'Ops! Seu acesso está temporariamente suspenso',
          `${error.message}\n\nObrigado por estar com a gente.`,
          [{ text: 'Entendi' }]
        );
      } else {
        Alert.alert('Erro', errorMessage(error));
      }
    } finally {
      setCarregando(false);
    }
  }

  function corBorda(campo, erro) {
    if (erro) return paleta.error;
    if (campoFocado === campo) return paleta.primary;
    return paleta.inputBorder;
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: paleta.background }]}>
      <StatusBar barStyle={paleta.statusBar} backgroundColor={paleta.background} />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            style={[
              styles.themeToggle,
              { backgroundColor: paleta.toggleBg, borderColor: paleta.toggleBorder },
            ]}
            onPress={alternarTema}
            activeOpacity={0.75}
            accessibilityLabel="Alternar tema"
          >
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon'}
              size={18}
              color={paleta.toggleIcon}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={[styles.brand, { color: paleta.fitColor }]}>
              Fit<Text style={styles.brandVale}>Vale</Text>
            </Text>
            <Text style={[styles.subtitle, { color: paleta.subtext }]}>
              Faça login na sua conta
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: paleta.label }]}>Usuário</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: paleta.inputBg,
                    borderColor: corBorda('email', erroEmail),
                    color: paleta.text,
                  },
                ]}
                placeholder="Seu usuário ou e-mail"
                placeholderTextColor={paleta.placeholder}
                value={email}
                onChangeText={(texto) => {
                  setEmail(texto);
                  if (erroEmail) setErroEmail('');
                }}
                onFocus={() => setCampoFocado('email')}
                onBlur={() => setCampoFocado(null)}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                returnKeyType="next"
              />
              {!!erroEmail && (
                <Text style={[styles.errorText, { color: paleta.error }]}>{erroEmail}</Text>
              )}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: paleta.label }]}>Senha</Text>
              <View
                style={[
                  styles.passwordContainer,
                  {
                    backgroundColor: paleta.inputBg,
                    borderColor: corBorda('senha', erroSenha),
                  },
                ]}
              >
                <TextInput
                  style={[styles.passwordInput, { color: paleta.text }]}
                  placeholder="Sua senha"
                  placeholderTextColor={paleta.placeholder}
                  secureTextEntry={!mostrarSenha}
                  value={senha}
                  onChangeText={(texto) => {
                    setSenha(texto);
                    if (erroSenha) setErroSenha('');
                  }}
                  onFocus={() => setCampoFocado('senha')}
                  onBlur={() => setCampoFocado(null)}
                  returnKeyType="done"
                  onSubmitEditing={entrar}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setMostrarSenha((prev) => !prev)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                    size={19}
                    color={paleta.iconMuted}
                  />
                </TouchableOpacity>
              </View>
              {!!erroSenha && (
                <Text style={[styles.errorText, { color: paleta.error }]}>{erroSenha}</Text>
              )}
            </View>

            <TouchableOpacity
              style={styles.forgotButton}
              onPress={esqueceuSenha}
              activeOpacity={0.7}
            >
              <Text style={[styles.forgotText, { color: paleta.link }]}>Esqueceu a senha?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.loginButton,
                carregando && styles.loginButtonDisabled,
              ]}
              onPress={entrar}
              disabled={carregando}
              activeOpacity={0.85}
            >
              {carregando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.loginButtonText}>Entrar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
