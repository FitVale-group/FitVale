import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text } from 'react-native';
import { Button, Field, Header, Loading, Screen, TelaComTeclado } from '../../components/ui';
import { useEstilos } from '../../theme/ThemeContext';
import { atualizarPerfil, getPerfil } from '../../Services/usuarioService';
import { saveSession, getSession } from '../../Services/session';
import { errorMessage } from '../../Services/api';
import { formatarData } from '../../utils/format';

/** Edição dos dados pessoais. Nascimento em DD/MM/AAAA; o servidor guarda em AAAA-MM-DD. */
export default function MeusDados({ navigation }) {
  const { s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    nota: { color: t.muted, fontSize: 13, marginBottom: 16 },
  }));
  const [perfil, setPerfil] = useState(null);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [endereco, setEndereco] = useState('');
  const [nasc, setNasc] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    getPerfil()
      .then((p) => {
        setPerfil(p);
        setNome(p.nome || '');
        setTelefone(p.telefone || '');
        setEndereco(p.endereco || '');
        setNasc(p.dataNasc ? formatarData(p.dataNasc) : '');
      })
      .catch((e) => {
        Alert.alert('Erro', errorMessage(e));
        navigation.goBack();
      });
  }, [navigation]);

  async function salvar() {
    if (!nome.trim()) return Alert.alert('Atenção', 'Informe o seu nome.');
    let dataNasc = '';
    if (nasc.trim()) {
      const m = nasc.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (!m) return Alert.alert('Atenção', 'Use a data no formato DD/MM/AAAA.');
      dataNasc = `${m[3]}-${m[2]}-${m[1]}`;
    }
    setSalvando(true);
    try {
      const novo = await atualizarPerfil({ nome: nome.trim(), telefone: telefone.trim(), endereco: endereco.trim(), dataNasc });
      const sessao = await getSession();
      if (sessao.token) await saveSession(sessao.token, novo); // mantém o nome salvo no aparelho em dia
      Alert.alert('Pronto!', 'Dados atualizados.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Não foi possível salvar', errorMessage(e));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Screen>
      <Header titulo="Meus dados" onVoltar={() => navigation.goBack()} />
      {!perfil ? (
        <Loading />
      ) : (
        <TelaComTeclado>
          <ScrollView contentContainerStyle={s.corpo} keyboardShouldPersistTaps="handled">
            <Text style={s.nota}>Login: {perfil.email}</Text>
            <Field label="Nome completo" value={nome} onChangeText={setNome} maxLength={100} />
            <Field label="Telefone" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" maxLength={20} />
            <Field label="Endereço" value={endereco} onChangeText={setEndereco} maxLength={100} />
            <Field label="Data de nascimento" value={nasc} onChangeText={setNasc} placeholder="DD/MM/AAAA" keyboardType="number-pad" maxLength={10} />
            <Button titulo="Salvar" carregando={salvando} onPress={salvar} />
          </ScrollView>
        </TelaComTeclado>
      )}
    </Screen>
  );
}
