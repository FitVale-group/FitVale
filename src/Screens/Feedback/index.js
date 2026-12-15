import React, { useState } from 'react';
import { Text, View, Image, TextInput, TouchableOpacity, Alert } from 'react-native';
import { FontAwesome } from '@expo/vector-icons'; // Importa a biblioteca de ícones
import FitValeLogo from "../../../assets/FitValeLogo.png";
import Sininho from "../../../assets/Sininho.png";
import styles from './style'; // Importe os estilos do novo arquivo
import usePerfil from '../../hooks/usePerfil';
import { enviarFeedback } from '../../Services/feedbackService';
import { errorMessage } from '../../Services/api';

export default function App({ navigation }) {
  const { perfil } = usePerfil();
  const [feedback, setFeedback] = useState(''); // Texto do feedback
  const [estrelas, setEstrelas] = useState(0);  // Quantidade de estrelas
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    if (enviando) return;
    if (estrelas === 0) {
      Alert.alert('Atenção', 'Escolha de 1 a 5 estrelas para avaliar.');
      return;
    }
    if (!feedback.trim()) {
      Alert.alert('Atenção', 'Escreva uma mensagem para nos ajudar a melhorar.');
      return;
    }

    setEnviando(true);
    try {
      await enviarFeedback(feedback.trim(), estrelas);
      Alert.alert('Feedback enviado', 'Obrigado pelo seu feedback!');
      setFeedback(''); // Limpa o campo de feedback após o envio
      setEstrelas(0);  // Reseta as estrelas após o envio
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Ocorreu um erro ao enviar seu feedback. Tente novamente mais tarde.'));
    } finally {
      setEnviando(false);
    }
  };

  // Função para renderizar as estrelas
  const renderEstrelas = () => {
    return (
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 20 }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => setEstrelas(star)}>
            <Text style={{ fontSize: 40, color: star <= estrelas ? '#FFD700' : '#CCCCCC' }}>
              ★
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.NavBar}>
        {perfil?.imagem ? (
          <Image source={{ uri: perfil.imagem }} style={{ width: 50, height: 50, borderRadius: 25, marginEnd: 92 }} />
        ) : (
          <Image source={FitValeLogo} style={{ marginEnd: 92, alignSelf: 'center' }} />
        )}
        <Image source={FitValeLogo} style={{ marginEnd: 92, alignSelf: 'center' }} />
        <Image source={Sininho} style={{ alignSelf: 'center' }} />
      </View>

      {/* Botão de Voltar */}
      <TouchableOpacity 
        style={{ marginLeft: 25, marginTop: 25 }}
        onPress={() => navigation.goBack()}
      >
        <FontAwesome name="arrow-left" size={24} color="#fff" />
      </TouchableOpacity>

      {/* parte das mensagens */}
      <View style={styles.feedbackContainer}>
        <Text style={styles.feedbackTitle}>Agradecemos seu feedback</Text>
        <Text style={styles.feedbackText}>
          Estamos sempre em busca de maneiras de 
          melhorar sua experiência. Por favor, reserve um 
          momento para evoluir e diga-nos o que você 
          pensa.
        </Text>

        {/* Componente de estrelas */}
        {renderEstrelas()}

        <TextInput
          style={styles.feedbackBox}
          placeholder="O que podemos fazer para melhorar sua experiência?"
          placeholderTextColor="#696969"
          onChangeText={text => setFeedback(text)}
          value={feedback}
          multiline={true} // Permite várias linhas
          textAlignVertical="top" // Alinha o texto no topo
        />

        {/* Botão */}
        <TouchableOpacity style={styles.submitButton} onPress={enviar} disabled={enviando}>
          <Text style={styles.submitButtonText}>{enviando ? 'Enviando...' : 'Enviar meu feedback'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
