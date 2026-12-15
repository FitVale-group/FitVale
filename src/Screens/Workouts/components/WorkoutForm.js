import React from 'react';
import { Text, View, TextInput, Image, Modal, TouchableOpacity, ScrollView } from 'react-native';
import adicionar from "../../../../assets/adicionar.png";
import lixeira from "../../../../assets/lixeira.png";
import styles from './builderStyles';

/**
 * Corpo da tela de montagem de treino (campos, lista de exercícios, modal de escolha e botão salvar).
 * O cabeçalho (foto do aluno ou seletor de imagem) fica em cada tela.
 */
export default function WorkoutForm({ builder, labelStyle = styles.label }) {
    const {
        nomeTreino, setNomeTreino, grupoMuscular, setGrupoMuscular,
        itens, removerExercicio, adicionarExercicio, exerciciosFiltrados, loading,
        busca, setBusca, valores, setValor,
        modalVisible, setModalVisible, salvar, salvando,
    } = builder;

    return (
        <View style={{ margin: 25 }}>
            <Text style={{ fontSize: 24, color: "#fff", fontWeight: "bold" }}>Montagem de Treino</Text>

            <View style={{ marginBottom: 20 }}>
                <Text style={labelStyle}>Nome</Text>
                <TextInput style={styles.input} value={nomeTreino} onChangeText={setNomeTreino} />
            </View>

            <View>
                <Text style={labelStyle}>Grupos Musculares</Text>
                <TextInput style={styles.input} value={grupoMuscular} onChangeText={setGrupoMuscular} />
            </View>

            {/* Lista de exercícios escolhidos */}
            {itens.length > 0 && (
                <View style={styles.listaExercicios}>
                    {itens.map((item, index) => (
                        <View key={`${item.codExercicio}-${index}`} style={styles.exercicioSelecionado}>
                            <Text style={styles.exercicioNome}>{item.nome}</Text>
                            <Text style={styles.exercicioInfo}>
                                Séries: {item.series}, Repetições: {item.repeticoes}, Carga: {item.carga} Kg
                            </Text>
                            <TouchableOpacity onPress={() => removerExercicio(index)}>
                                <Image source={lixeira} style={styles.lixeiraIcon} />
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            )}

            {/* Botão para abrir o Modal */}
            <TouchableOpacity onPress={() => setModalVisible(true)}>
                <Image style={{ marginTop: 20 }} source={adicionar} />
            </TouchableOpacity>

            {/* Botão para salvar o treino */}
            <TouchableOpacity style={styles.botao} onPress={salvar} disabled={salvando}>
                <Text style={{ fontSize: 16, fontWeight: "bold", color: "#fff" }}>
                    {salvando ? 'Salvando...' : 'Salvar Treino'}
                </Text>
            </TouchableOpacity>

            {/* Modal de escolha de exercício */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
                        <TextInput
                            style={styles.pesquisar}
                            placeholder="Pesquise o exercício aqui"
                            placeholderTextColor="#C0BEBE"
                            value={busca}
                            onChangeText={setBusca}
                        />
                        <View>
                            {loading ? (
                                <Text style={styles.loadingText}>Carregando exercícios...</Text>
                            ) : exerciciosFiltrados.length === 0 ? (
                                <Text style={styles.loadingText}>Nenhum exercício encontrado.</Text>
                            ) : (
                                exerciciosFiltrados.map((exercicio) => (
                                    <TouchableOpacity
                                        style={styles.CardLista}
                                        key={exercicio.id}
                                        onPress={() => adicionarExercicio(exercicio)} // toque no card = adicionar
                                    >
                                        <Text style={styles.NameExercicio}>{exercicio.nome}</Text>
                                        <Text style={styles.nameGrupo}>{exercicio.grupoMuscular}</Text>

                                        <View style={{ flexDirection: "row", justifyContent: "space-evenly" }}>
                                            {/* Cada exercício guarda seus próprios valores */}
                                            <TextInput
                                                style={styles.input}
                                                placeholder="Séries"
                                                placeholderTextColor="#6a11f5"
                                                keyboardType="numeric"
                                                value={valores[exercicio.id]?.series ?? ''}
                                                onChangeText={(t) => setValor(exercicio.id, 'series', t)}
                                            />
                                            <TextInput
                                                style={styles.input}
                                                placeholder="Repetições"
                                                placeholderTextColor="#6a11f5"
                                                keyboardType="numeric"
                                                value={valores[exercicio.id]?.repeticoes ?? ''}
                                                onChangeText={(t) => setValor(exercicio.id, 'repeticoes', t)}
                                            />
                                            <TextInput
                                                style={styles.input}
                                                placeholder="Carga"
                                                placeholderTextColor="#6a11f5"
                                                keyboardType="numeric"
                                                value={valores[exercicio.id]?.carga ?? ''}
                                                onChangeText={(t) => setValor(exercicio.id, 'carga', t)}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                ))
                            )}
                        </View>

                        {/* Fechar Modal */}
                        <TouchableOpacity style={styles.botaoFecharModal} onPress={() => setModalVisible(false)}>
                            <Text style={{ fontSize: 16, fontWeight: "bold", color: "#fff" }}>Fechar</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </Modal>
        </View>
    );
}
