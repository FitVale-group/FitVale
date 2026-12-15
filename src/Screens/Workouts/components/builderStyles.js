import { StyleSheet } from 'react-native';

/** Estilos compartilhados pelas duas telas de montagem de treino (aluno e instrutor). */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#18191E',
    },
    fotoAluno: {
        width: 393,
        height: 291,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fotoAlunoCabecalho: {
        width: 393,
        height: 291,
    },
    input: {
        fontSize: 16,
        borderBottomWidth: 1,
        borderColor: '#fff',
        color: "#fff",
        fontWeight: "bold",
    },
    modalContainer: {
        flex: 1,
    },
    modalContent: {
        backgroundColor: '#18191E',
        padding: 20,
        borderRadius: 30,
        height: 673,
        marginTop: 100,
    },
    pesquisar: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 13,
        width: 345,
        height: 55,
        backgroundColor: "#242529",
        borderRadius: 14,
        paddingLeft: 25,
        marginTop: 55
    },
    botao: {
        width: 239,
        height: 51,
        backgroundColor: "#6A11F5",
        borderRadius: 14,
        marginTop: 40,
        alignSelf: "center",
        alignItems: "center",
        justifyContent: "center"
    },
    botaoFecharModal: {
        alignSelf: "center",
        padding: 15,
        marginBottom: 40,
    },
    CardLista: {
        marginTop: 60,
        width: "100%",
        height: 80,
        backgroundColor: "#242529",
        borderRadius: 20,
        justifyContent: 'center',
        paddingLeft: 20,
    },
    NameExercicio: {
        fontWeight: "bold",
        color: "#fff",
    },
    exercicioNome: {
        fontWeight: "bold",
        color: "#fff",
    },
    nameGrupo: {
        fontWeight: "bold",
        color: "#C0BEBE",
    },
    listaExercicios: {
        marginTop: 20
    },
    exercicioSelecionado: {
        backgroundColor: "#242529",
        padding: 15,
        borderRadius: 20,
        marginTop: 10,
        paddingLeft: 20,
    },
    lixeiraIcon: {
        width: 24,
        height: 24,
    },
    adicionarContainer: {
        width: 393,
        height: 291,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#242529', // Cor de fundo enquanto não houver imagem
    },
    adicionarIcon: {
        width: 50,
        height: 50,
        tintColor: '#fff', // Cor do ícone de adição
    },
    label: {
        color: "#fff",
        fontWeight: "bold"
    },
    labelAluno: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#C0BEBE",
    },
    exercicioInfo: {
        color: "#fff",
    },
    loadingText: {
        color: "#fff",
    },
});

export default styles;
