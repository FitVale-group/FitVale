import React, { useState, useEffect } from 'react';
import { Text, View, Image, TouchableOpacity, Alert } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { Menu, Divider, Provider } from 'react-native-paper';
import Perfil from "../../../assets/Perfil.png";
import styles from './style';
import { getInstrutores } from '../../Services/usuarioService';
import { abrirConversa } from '../../Services/chatService';
import { errorMessage } from '../../Services/api';
import { nomeCurto, calcularIdade } from '../../utils/format';

/** Lista de instrutores disponíveis; tocar em um deles abre o chat com ele. */
const PersonalScreen = ({ navigation }) => {
  const [visibleMenus, setVisibleMenus] = useState({});
  const [instrutores, setInstrutores] = useState([]);

  const openMenu = (instrutorId) => setVisibleMenus((prev) => ({ ...prev, [instrutorId]: true }));
  const closeMenu = (instrutorId) => setVisibleMenus((prev) => ({ ...prev, [instrutorId]: false }));

  useEffect(() => {
    let ativo = true;
    getInstrutores()
      .then((lista) => ativo && setInstrutores(lista))
      .catch((e) => Alert.alert('Erro', errorMessage(e, 'Não foi possível carregar os instrutores.')));
    return () => {
      ativo = false;
    };
  }, []);

  // O servidor cria (ou reaproveita) o canal; assim aluno e instrutor sempre caem no mesmo.
  const handleChatPress = async (instrutor) => {
    try {
      const conversa = await abrirConversa(instrutor.id);
      navigation.navigate('ChatView', { canal: conversa.canal, contato: conversa.contato });
    } catch (error) {
      Alert.alert('Erro ao configurar o chat', errorMessage(error));
    }
  };

  return (
    <Provider>
      <View style={styles.container}>
        <View style={styles.Navbar}>
          <Text style={styles.textoNav}>Personal</Text>
          <FontAwesome5 onPress={() => navigation.navigate('Chat')} style={styles.comment} name="comment" size={30} color={"#fff"} />
          <Image source={Perfil} />
        </View>

        <View style={styles.conteudo}>
          <Text style={styles.texto}>Lista de Personais disponíveis</Text>

          {instrutores.map((instrutor) => (
            <TouchableOpacity key={instrutor.id} style={styles.fundoCard}
              onPress={() => handleChatPress(instrutor)}
            >
              <Image style={styles.fotocard} source={{ uri: instrutor.imagem }} />
              <View style={styles.textosCard}>
                <Text style={styles.texto}>{nomeCurto(instrutor.nome)}</Text>
                <Text style={styles.textoSecundario}>Idade: {calcularIdade(instrutor.dataNasc) ?? '-'}</Text>
                <Text style={styles.textoRoxo}>Email: {instrutor.email}</Text>
              </View>

              <Menu
                visible={!!visibleMenus[instrutor.id]}
                onDismiss={() => closeMenu(instrutor.id)}
                anchor={
                  <TouchableOpacity onPress={() => openMenu(instrutor.id)}>
                    <FontAwesome5 name="ellipsis-v" size={20} color="#fff" />
                  </TouchableOpacity>
                }
              >
                <Divider />
                <Menu.Item onPress={() => { handleChatPress(instrutor); closeMenu(instrutor.id); }} title="Chat" />
              </Menu>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Provider>
  );
};

export default PersonalScreen;
