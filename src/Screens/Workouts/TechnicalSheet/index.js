import React, { useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import chat from "../../../../assets/chat.png";
import perfilPadrao from "../../../../assets/perfilFlavia.png";
import styles from './style';
import usePerfil from '../../../hooks/usePerfil';

/** Ficha técnica - parte 1 de 2 (o aluno responde; o instrutor usa para montar o treino). */
const TechnicalSheet1 = ({ navigation }) => {
  const { perfil } = usePerfil();
  const fotoPerfil = perfil?.imagem ? { uri: perfil.imagem } : perfilPadrao;

  const [formData, setFormData] = useState({
    altura: '',
    peso: '',
    objetivos: '',
    diasTreino: '',
    experiencia: ''
  });

  const handleProximo = () => {
    const { altura, peso, objetivos, diasTreino, experiencia } = formData;

    // Verificando se todos os campos estão preenchidos
    if (![altura, peso, objetivos, diasTreino, experiencia].every((campo) => campo.trim())) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    // Navega para a próxima tela passando o formData
    navigation.navigate('TechnicalSheet2', { formData });
  };

  return (
    <View style={styles.container}>
      <View style={styles.Navbar}>
        <Text style={styles.textoNav}>Ficha Técnica</Text>
        <Image style={styles.chat} source={chat} />
        <Image style={styles.perfil} source={fotoPerfil} />
      </View>

      <View style={styles.conteudo}>
        <Text style={styles.textoTitulo}>Perguntas necessárias para emissão de ficha de treino:</Text>

        <Text style={styles.textoPerguntas}>Sua Altura(cm)</Text>
        <TextInput
          style={styles.input}
          value={formData.altura}
          onChangeText={(text) => setFormData({ ...formData, altura: text })}
          underlineColorAndroid="transparent"
        />

        <Text style={styles.textoPerguntas}>Seu Peso(kg)</Text>
        <TextInput
          style={styles.input}
          value={formData.peso}
          onChangeText={(text) => setFormData({ ...formData, peso: text })}
          underlineColorAndroid="transparent"
        />

        <Text style={styles.textoPerguntas}>Quais são seus objetivos de condicionamento físico (perda de peso, ganho de massa, etc.)</Text>
        <TextInput
          style={styles.input}
          value={formData.objetivos}
          onChangeText={(text) => setFormData({ ...formData, objetivos: text })}
          underlineColorAndroid="transparent"
        />

        <Text style={styles.textoPerguntas}>Quantos dias na semana está disposto a se dedicar ao treino?</Text>
        <TextInput
          style={styles.input}
          value={formData.diasTreino}
          onChangeText={(text) => setFormData({ ...formData, diasTreino: text })}
          underlineColorAndroid="transparent"
        />

        <Text style={styles.textoPerguntas}>Você já teve alguma experiência prévia com treinamento físico? Se sim, por favor, descreva brevemente.</Text>
        <TextInput
          style={styles.input}
          value={formData.experiencia}
          onChangeText={(text) => setFormData({ ...formData, experiencia: text })}
          underlineColorAndroid="transparent"
        />

        <TouchableOpacity onPress={handleProximo} style={styles.botao}>
          <Text style={styles.textoBotao}>Próximo</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default TechnicalSheet1;
