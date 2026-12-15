import React, { useCallback, useState } from 'react';
import { Text, View, Image, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import styleClaro from './styleClaro';
import styleEscuro from './styleEscuro';
import fotoSistema from '../../../assets/fotoSistema.png';
import useThemeStyle from '../../hooks/useThemeStyle';
import usePerfil from '../../hooks/usePerfil';
import { getConversas } from '../../Services/chatService';

const INTERVALO_ATUALIZACAO_MS = 5000;

const Chat = ({ navigation }) => {
  const styles = useThemeStyle(styleClaro, styleEscuro);
  const { perfil } = usePerfil();
  const [conversas, setConversas] = useState([]);
  const [focusedButton, setFocusedButton] = useState('conversas'); // Botão ativo

  // Carrega as conversas ao abrir a tela e atualiza a cada 5 s enquanto ela está em foco
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      const carregar = () =>
        getConversas()
          .then((lista) => ativo && setConversas(lista))
          .catch((e) => console.log('Erro ao listar conversas:', e.message));

      carregar();
      const intervalo = setInterval(carregar, INTERVALO_ATUALIZACAO_MS);
      return () => {
        ativo = false;
        clearInterval(intervalo);
      };
    }, [])
  );

  const abrirConversa = (conversa) =>
    navigation.navigate('ChatView', {
      canal: conversa.canal,
      contato: conversa.contato,
    });

  const renderConversa = ({ item }) => (
    <TouchableOpacity
      onPress={() => abrirConversa(item)}
      style={{ flexDirection: "row", marginTop: 15 }}
    >
      <Image
        style={{ width: 50, height: 50, borderRadius: 25 }}
        source={{ uri: item.contato.imagem }}
      />
      <View style={{ marginLeft: 10 }}>
        <Text style={styles.NomeContato}>{item.contato.nome}</Text>
      </View>
    </TouchableOpacity>
  );

  const handleButtonPress = (button) => {
    setFocusedButton(button);
  };

  return (
    <View style={styles.container}>
      <View style={styles.Navbar}>
        <View>
          <Text style={styles.textoNav}>Chat</Text>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
          <Image style={styles.ProfileImage} source={{ uri: perfil?.imagem }} />
        </TouchableOpacity>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.iconesCima}>
          <Text style={styles.textAtividade}>
            Atividade
          </Text>
        </View>

        <View style={styles.botoesConversas}>
          <TouchableOpacity
            style={focusedButton === 'conversas' ? styles.conversasFoco : styles.conversasDesfoco}
            onPress={() => handleButtonPress('conversas')}
          >
            <Text style={{ alignSelf: "center", color: "#fff", fontWeight: "bold", fontSize: 14 }}>
              Conversas ({conversas.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={focusedButton === 'sistema' ? styles.conversasFoco : styles.conversasDesfoco}
            onPress={() => handleButtonPress('sistema')}
          >
            <Text style={{ alignSelf: "center", color: "#fff", fontWeight: "bold", fontSize: 14 }}>
              Sistema
            </Text>
          </TouchableOpacity>
        </View>

        {/* Views condicionais para o conteúdo baseado no botão em foco */}
        {focusedButton === 'conversas' && (
          <View style={styles.CardConversas}>
            {conversas.length > 0 ? (
              <FlatList
                data={conversas}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderConversa}
              />
            ) : (
              <Text style={{ textAlign: 'center', marginTop: 20 }}>
                Nenhuma conversa iniciada.
              </Text>
            )}
          </View>
        )}

        {focusedButton === 'sistema' && (
          <View style={styles.CardSistema}>
            <TouchableOpacity
              onPress={() => Alert.alert('FitVale', 'Os avisos do sistema aparecerão aqui em breve.')}
              style={{ flexDirection: "row", alignItems: "center" }}
            >
              <Image
                style={styles.fotoPerfil}
                source={fotoSistema}
              />
              <View style={styles.NomePerfil}>
                <Text style={styles.textFitVale}>FitVale</Text>
              </View>
              <Text style={{ color: "#C0BEBE", marginLeft: 90, fontWeight: "bold" }}>23:19</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

export default Chat;
