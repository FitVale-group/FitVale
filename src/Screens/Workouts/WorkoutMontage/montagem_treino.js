import React, { useEffect, useState } from 'react';
import { Text, View, ImageBackground, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import FotoAluno from "../../../../assets/Vitor-Aluno.png";
import styles from '../components/builderStyles';
import WorkoutForm from '../components/WorkoutForm';
import useWorkoutBuilder from '../components/useWorkoutBuilder';
import usePerfil from '../../../hooks/usePerfil';
import { getMinhaFicha } from '../../../Services/fichaService';
import { calcularIdade, primeiroNome } from '../../../utils/format';

/** O próprio aluno monta o seu treino. O servidor associa o treino ao aluno logado. */
export default function MontagemTreinoAluno() {
    const navigation = useNavigation();
    const builder = useWorkoutBuilder({ onSalvo: () => navigation.goBack() });
    const { perfil } = usePerfil();
    const [ficha, setFicha] = useState(null);

    useEffect(() => {
        let ativo = true;
        getMinhaFicha()
            .then((f) => ativo && setFicha(f))
            .catch(() => {}); // sem ficha, o cabeçalho só não mostra objetivo/experiência
        return () => {
            ativo = false;
        };
 fetchexercicios();
    }, []);

    const idade = calcularIdade(perfil?.dataNasc);
    const titulo = perfil ? `${primeiroNome(perfil.nome)}${idade !== null ? `, ${idade}` : ''}` : '';

    return (
        <ScrollView style={styles.container}>
            <ImageBackground
                style={styles.fotoAlunoCabecalho} source={perfil?.imagem ? { uri: perfil.imagem } : FotoAluno}
            >
                <View style={{ width: 393, height: 291, justifyContent: "flex-end", marginLeft: 25, paddingBottom: 20 }}>
                    <Text style={{ fontSize: 24, color: "#fff", fontWeight: "bold", marginBottom: 5 }}>{titulo}</Text>
                    {ficha?.objetivos ? (
                        <Text style={{ fontSize: 12, color: "#C0BEBE", fontWeight: 'bold', marginBottom: 5 }}>Objetivo: {ficha.objetivos}</Text>
                    ) : null}

                    {ficha?.experiencia ? (
                        <View style={{ flexDirection: "row" }}>
                            <Text style={{ fontSize: 12, color: "#C0BEBE", fontWeight: 'bold' }}>Experiência: </Text>
                            <Text style={{ fontSize: 12, color: "#6A11F5", fontWeight: 'bold' }}>{ficha.experiencia}</Text>
                        </View>
                    ) : null}
                </View>
            </ImageBackground>

            <WorkoutForm builder={builder} labelStyle={styles.labelAluno} />
        </ScrollView>
    );
}
