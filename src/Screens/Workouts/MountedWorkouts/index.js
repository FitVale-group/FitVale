import React, { useCallback, useState } from 'react';
import { Text, View, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import styleClaro from './styleClaro';
import styleEscuro from './styleEscuro';
import useThemeStyle from '../../../hooks/useThemeStyle';
import { getTreinos } from '../../../Services/treinoService';
import { errorMessage } from '../../../Services/api';

const Treinos = ({ navigation }) => {
  const styles = useThemeStyle(styleClaro, styleEscuro);
  const [treinos, setTreinos] = useState([]);
  const [loading, setLoading] = useState(true); // Estado para controlar o carregamento

  // Recarrega ao entrar na aba (assim um treino recém-criado já aparece)
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      getTreinos()
        .then((lista) => ativo && setTreinos(lista))
        .catch((error) => Alert.alert("Erro", errorMessage(error, "Erro ao buscar treinos.")))
        .finally(() => ativo && setLoading(false));
      return () => {
        ativo = false;
      };
    }, [])
  );

  // Função para navegar para a tela de exercícios de um treino específico
  const handleTreinoPress = (treino) => {
    navigation.navigate('Exercises', { treino });
  };

  // Renderização condicional: se estiver carregando, mostra uma mensagem, se não, verifica se há treinos
  return (
    <View style={styles.container}>
      {loading ? (
        <Text style={styles.loadingText}>Carregando...</Text> // Exibe enquanto carrega
      ) : (
        <ScrollView>

          <Text style={styles.TreinosText}>Treinos Cadastrados</Text>
          {treinos.length > 0 ? (
            // Se há treinos cadastrados, mostra a lista
            treinos.map((treino) => (
              <TouchableOpacity
                key={treino.id}
                style={styles.especificacoesCard}
                onPress={() => handleTreinoPress(treino)}
              >
                <View>
                  <Text style={styles.treinoNome}>{treino.nome}</Text>
                </View>

                <View style={{ marginLeft: 15, alignSelf: "center", justifyContent: "space-between" }}>
                  <Text style={styles.GrupoMuscularTitulo}>Grupo Muscular: </Text>
                  <Text style={styles.grupoMuscular}>{treino.grupoMuscular}</Text>
                </View>

                {/* Exibe o número de exercícios */}
                <View style={{ justifyContent: "center", alignItems: "center" }}>
                  <Text style={styles.numeroExercicios}>{treino.totalExercicios}</Text>
                  <Text style={styles.textExercicios}>Exercícios</Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.noTreinoContainer}>
              <Text style={styles.noTreinoText}>Nenhum treino encontrado</Text>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => navigation.navigate('WorkoutMontageAluno')} // Navega para a tela de criação de treino
              >
                <Text style={styles.createButtonText}>Criar Novo Treino</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.createButton}
                onPress={() => navigation.navigate('TechnicalSheet')} // Navega para a tela de criação de treino
              >
                <Text style={styles.createButtonText}>Emitir Ficha de Treino</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

export default Treinos;
