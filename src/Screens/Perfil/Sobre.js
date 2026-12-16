import React from 'react';
import { Image, ScrollView, Text } from 'react-native';
import { Card, Header, Screen } from '../../components/ui';
import { useEstilos } from '../../theme/ThemeContext';
import logo from '../../../assets/FitValeLogo.png';

export default function Sobre({ navigation }) {
  const { s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40, alignItems: 'center' },
    logo: { width: 120, height: 120, resizeMode: 'contain', marginVertical: 10 },
    nome: { color: t.text, fontSize: 24, fontWeight: 'bold' },
    versao: { color: t.muted, fontSize: 13, marginTop: 2, marginBottom: 18 },
    texto: { color: t.textSoft, fontSize: 14, lineHeight: 22, textAlign: 'center' },
    titulo: { color: t.text, fontSize: 15, fontWeight: 'bold', marginBottom: 8 },
  }));
  return (
    <Screen>
      <Header titulo="Sobre" onVoltar={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={s.corpo}>
        <Image source={logo} style={s.logo} />
        <Text style={s.nome}>FitVale</Text>
        <Text style={s.versao}>Versão 2.0.0</Text>
        <Card style={{ width: '100%' }}>
          <Text style={s.texto}>
            Aplicativo para academias: treinos montados pelo aluno ou por instrutores, chat, controle de mensalidade e avisos da academia.
            A FitVale é uma academia de exemplo criada como Trabalho de Conclusão de Curso (ETEC) para demonstrar o sistema.
          </Text>
        </Card>
        <Card style={{ width: '100%', marginTop: 12 }}>
          <Text style={s.titulo}>Tecnologias</Text>
          <Text style={[s.texto, { textAlign: 'left' }]}>App: React Native e Expo{'\n'}Servidor: PHP 8 com API REST{'\n'}Banco: MySQL{'\n'}Hospedagem: Render</Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}
