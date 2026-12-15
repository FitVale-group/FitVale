import React from 'react';
import { View, ImageBackground, Image, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import adicionar from "../../../../../assets/adicionar.png";
import styles from '../../components/builderStyles';
import WorkoutForm from '../../components/WorkoutForm';
import useWorkoutBuilder from '../../components/useWorkoutBuilder';

/** Instrutor monta um treino para o aluno que pediu a ficha (recebe { alunoId } pela navegação). */
export default function MontagemTreinoInstrutor() {
    const navigation = useNavigation();
    const { alunoId } = useRoute().params;
    const builder = useWorkoutBuilder({ alunoId, onSalvo: () => navigation.goBack() });

    return (
        <ScrollView style={styles.container}>
            {/* Seção de imagem (capa do treino) */}
            <TouchableOpacity onPress={builder.escolherFoto}>
                {builder.foto ? (
                    <ImageBackground source={{ uri: builder.foto }} style={styles.fotoAluno} />
                ) : (
                    <View style={styles.adicionarContainer}>
                        <Image source={adicionar} style={styles.adicionarIcon} />
                    </View>
                )}
            </TouchableOpacity>

            <WorkoutForm builder={builder} />
        </ScrollView>
    );
}
