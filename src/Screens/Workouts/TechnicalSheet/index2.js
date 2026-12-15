import React, { useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import chat from "../../../../assets/chat.png";
import perfilPadrao from "../../../../assets/perfilFlavia.png";
import styles from './style';
import usePerfil from '../../../hooks/usePerfil';
import { enviarFicha } from '../../../Services/fichaService';
import { errorMessage } from '../../../Services/api';

/** Ficha técnica - parte 2 de 2: junta as respostas das duas telas e envia ao servidor. */
const TechnicalSheet2 = ({ navigation, route }) => {
  const { formData } = route.params; // Recebe os dados da primeira tela
  const { perfil } = usePerfil();
  const fotoPerfil = perfil?.imagem ? { uri: perfil.imagem } : perfilPadrao;
  const [enviando, setEnviando] = useState(false);

  const [additionalData, setAdditionalData] = useState({
    preferencia: '',
    restricoes: '',
    habitos: '',
    nivelCondicionamento: '',
    comentarios: ''
  });

  const handleEnviar = async () => {
    if (enviando) return;

    // Verificando se todos os campos estão preenchidos
    if (!Object.values(additionalData).every((campo) => campo.trim())) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    setEnviando(true);
    try {
      // O servidor sabe quem é o aluno pelo login (token), não precisa mandar o id
      await enviarFicha({ ...formData, ...additionalData });
      navigation.navigate('waitingScreen');
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Não foi possível enviar os dados. Tente novamente mais tarde.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.Navbar}>
        <Text style={styles.textoNav}>Ficha Técnica</Text>
        <Image style={styles.chat} source={chat} />
        <Image style={styles.perfil} source={fotoPerfil} />
      </View>

      <View style={styles.conteudo}>
        <Text style={styles.textoTitulo}>Perguntas adicionais:</Text>

        <Text style={styles.textoPerguntas}>Você tem alguma preferência por tipos específicos de exercícios?</Text>
        <TextInput
          style={styles.input}
          value={additionalData.preferencia}
          onChangeText={(text) => setAdditionalData({ ...additionalData, preferencia: text })}
          underlineColorAndroid="transparent"
        />

        <Text style={styles.textoPerguntas}>Você possui alguma restrição alimentar?</Text>
        <TextInput
          style={styles.input}
          value={additionalData.restricoes}
          onChangeText={(text) => setAdditionalData({ ...additionalData, restricoes: text })}
          underlineColorAndroid="transparent"
        />

        <Text style={styles.textoPerguntas}>Você fuma ou consome álcool regularmente?</Text>
        <TextInput
          style={styles.input}
          value={additionalData.habitos}
          onChangeText={(text) => setAdditionalData({ ...additionalData, habitos: text })}
          underlineColorAndroid="transparent"
        />

        <Text style={styles.textoPerguntas}>Qual é o seu nível de condicionamento físico atual?</Text>
        <TextInput
          style={styles.input}
          value={additionalData.nivelCondicionamento}
          onChangeText={(text) => setAdditionalData({ ...additionalData, nivelCondicionamento: text })}
          underlineColorAndroid="transparent"
        />

        <Text style={styles.textoPerguntas}>Você tem algum outro comentário ou informação relevante que gostaria de compartilhar?</Text>
        <TextInput
          style={styles.input}
          value={additionalData.comentarios}
          onChangeText={(text) => setAdditionalData({ ...additionalData, comentarios: text })}
          underlineColorAndroid="transparent"
        />

        <TouchableOpacity onPress={handleEnviar} style={styles.botao} disabled={enviando}>
          <Text style={styles.textoBotao}>{enviando ? 'Enviando...' : 'Enviar'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default TechnicalSheet2;
