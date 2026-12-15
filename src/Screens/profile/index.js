import React from 'react';
import { Text, View, Image, ScrollView, TouchableOpacity } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styleClaro from './styleClaro';
import styleEscuro from './styleEscuro';
import useThemeStyle from '../../hooks/useThemeStyle';
import usePerfil from '../../hooks/usePerfil';
import { clearSession } from '../../Services/session';

const Perfil = ({ navigation }) => {
  const styles = useThemeStyle(styleClaro, styleEscuro);
  const { perfil } = usePerfil();

  // Encerra a sessão de verdade (apaga o token) e impede de voltar com o botão "voltar"
  const sair = async () => {
    await clearSession();
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.NavBar}>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ marginLeft: 25 }}>
            <Image source={{ uri: perfil?.imagem }} style={styles.ProfileImage} />
          </View>
          
          <View style={{ marginLeft: 20, alignSelf: 'center' }}>
            <Text style={{ fontSize: 14, fontWeight: 'bold', color: "#fff" }}>{perfil?.nome}</Text>
            <Text style={styles.sectionText}>{perfil?.email}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.MinhaConta}>
          <Text style={styles.textProfile}>Minha Conta</Text>
          <View style={styles.section}>
            <Text style={styles.sectionText}>Conta & Segurança</Text>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionText}>Endereço</Text>
          </View>
        </View>
        <View style={styles.Definicao}>
          <Text style={styles.textProfile}>Definição</Text>
          <TouchableOpacity style={styles.section} onPress={() => navigation.navigate('Themes')}>
            <Text style={styles.sectionText}>Temas</Text>
          </TouchableOpacity>
          <View style={styles.section}>
            <Text style={styles.sectionText}>Configurações de Privacidade</Text>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionText}>Idioma/Linguagem</Text>
            <Text style={styles.subSectionText}>Português Brasil</Text>
          </View>
        </View>

        <View style={styles.Suporte}>
          <Text style={styles.textProfile}>Suporte</Text>
          <View style={styles.section}>
            <Text style={styles.sectionText}>Central de Ajuda</Text>
          </View>
          <TouchableOpacity style={styles.section} onPress={() => navigation.navigate('Feedback')}>
            <Text style={styles.sectionText}>Feedback</Text>
          </TouchableOpacity>
          <View style={styles.section}>
            <Text style={styles.sectionText}>Sobre</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.botaoSair} onPress={sair}>
          <Text style={{color: "#fff", fontWeight: "bold", fontSize: 13}}>Sair</Text>
        </TouchableOpacity>
        <Text style={{color: "#000", alignSelf: "center", fontSize: 10}}>FitVale v1.0.1</Text>
      </ScrollView>
    </View>
  );
};

export default Perfil;
