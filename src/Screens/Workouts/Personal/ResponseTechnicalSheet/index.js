import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { getFichaDoAluno } from '../../../../Services/fichaService';
import { errorMessage } from '../../../../Services/api';

// Cada pergunta da ficha vira uma "sanfona" na tela (campo = nome no servidor)
const PERGUNTAS = [
    { campo: 'altura', titulo: 'Altura(cm)' },
    { campo: 'peso', titulo: 'Peso(kg)' },
    { campo: 'objetivos', titulo: 'Objetivos' },
    { campo: 'diasTreino', titulo: 'Quantos dias semanais de treino' },
    { campo: 'experiencia', titulo: 'Experiência com treinamento físico' },
    { campo: 'preferencia', titulo: 'Preferência por exercícios' },
    { campo: 'restricoes', titulo: 'Restrição alimentar' },
    { campo: 'habitos', titulo: 'Fuma ou consome álcool regularmente' },
    { campo: 'nivelCondicionamento', titulo: 'Nível de condicionamento' },
    { campo: 'comentarios', titulo: 'Comentários adicionais' },
];

/** O instrutor vê as respostas da ficha técnica do aluno (recebe { alunoId } pela navegação). */
export default function App({ navigation, route }) {
    const { alunoId } = route.params;
    const [ficha, setFicha] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [abertas, setAbertas] = useState({}); // campo -> aberto?

    useEffect(() => {
        let ativo = true;
        getFichaDoAluno(alunoId)
            .then((dados) => ativo && setFicha(dados))
            .catch((error) => Alert.alert('Erro', errorMessage(error, 'Erro ao buscar a ficha técnica.')))
            .finally(() => ativo && setCarregando(false));
        return () => {
            ativo = false;
        };
    }, [alunoId]);

    const alternar = (campo) => setAbertas((atuais) => ({ ...atuais, [campo]: !atuais[campo] }));

    return (
        <ScrollView style={styles.container}>
            <View style={{ margin: 25 }}>
                {/* Botão de Voltar */}
                <TouchableOpacity
                    style={{ marginTop: 25 }}
                    onPress={() => navigation.goBack()}
                >
                    <FontAwesome name="arrow-left" size={24} color="#fff" />
                </TouchableOpacity>

                <Text style={{ fontSize: 24, color: "#fff", fontWeight: "bold", marginTop: 20 }}>
                    Respostas para ficha técnica
                </Text>

                {PERGUNTAS.map(({ campo, titulo }) => (
                    <View key={campo}>
                        <TouchableOpacity onPress={() => alternar(campo)} style={styles.dropdownButton}>
                            <Text style={{ color: "#fff", fontWeight: "bold" }}>{titulo}</Text>
                        </TouchableOpacity>
                        {abertas[campo] && (
                            <View style={styles.dropdown}>
                                <Text style={styles.dropdownItem}>
                                    {carregando ? 'Carregando...' : (ficha && ficha[campo]) || 'Sem resposta'}
                                </Text>
                            </View>
                        )}
                    </View>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#18191E',
    },
    dropdownButton: {
        backgroundColor: "#242529",
        padding: 10,
        borderRadius: 5,
        marginVertical: 10,
        alignItems: "center",
        width: "100%",
        marginTop: 15
    },
    dropdown: {
        backgroundColor: "#6a11f5",
        borderRadius: 10,
        padding: 10,
        marginTop: 5,
        width: "100%",
    },
    dropdownItem: {
        color: "#fff",
        fontSize: 14,
        paddingVertical: 5,
    }
});
