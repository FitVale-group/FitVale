import React, { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { Button, Field, Header, Screen, TelaComTeclado } from '../../components/ui';
import { trocarSenha } from '../../Services/usuarioService';
import { errorMessage } from '../../Services/api';

export default function AlterarSenha({ navigation }) {
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirma, setConfirma] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (!atual || !nova) return Alert.alert('Atenção', 'Preencha a senha atual e a nova senha.');
    if (nova.length < 4) return Alert.alert('Atenção', 'A nova senha deve ter pelo menos 4 caracteres.');
    if (nova !== confirma) return Alert.alert('Atenção', 'A confirmação não é igual à nova senha.');
    setSalvando(true);
    try {
      await trocarSenha(atual, nova);
      Alert.alert('Senha alterada', 'Use a nova senha no próximo login.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('Não foi possível alterar', errorMessage(e));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Screen>
      <Header titulo="Alterar senha" onVoltar={() => navigation.goBack()} />
      <TelaComTeclado>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Field label="Senha atual" value={atual} onChangeText={setAtual} secureTextEntry autoCapitalize="none" />
          <Field label="Nova senha" value={nova} onChangeText={setNova} secureTextEntry autoCapitalize="none" />
          <Field label="Confirmar nova senha" value={confirma} onChangeText={setConfirma} secureTextEntry autoCapitalize="none" />
          <Button titulo="Salvar nova senha" carregando={salvando} onPress={salvar} />
        </ScrollView>
      </TelaComTeclado>
    </Screen>
  );
}
