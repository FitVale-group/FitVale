import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getExercicios, salvarTreino } from '../../../Services/treinoService';
import { errorMessage } from '../../../Services/api';

const semAcento = (texto) =>
    String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const inteiroPositivo = (valor) => /^\d+$/.test(String(valor).trim()) && Number(valor) > 0;

/**
 * Toda a lógica da montagem de treino (usada pelas telas do aluno e do instrutor):
 * catálogo de exercícios, itens escolhidos, validação e envio ao servidor.
 *
 * @param {{alunoId?: number, onSalvo?: () => void}} opcoes
 *   alunoId: aluno que receberá o treino (instrutor). Para o aluno, o servidor usa o próprio login.
 */
export default function useWorkoutBuilder({ alunoId, onSalvo } = {}) {
    const [catalogo, setCatalogo] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busca, setBusca] = useState('');
    const [modalVisible, setModalVisible] = useState(false);

    const [nomeTreino, setNomeTreino] = useState('');
    const [grupoMuscular, setGrupoMuscular] = useState('');
    const [foto, setFoto] = useState(null);
    const [itens, setItens] = useState([]); // exercícios já escolhidos
    const [valores, setValores] = useState({}); // séries/repetições/carga digitados no modal, por exercício
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        let ativo = true;
        getExercicios()
            .then((lista) => ativo && setCatalogo(lista))
            .catch((e) => Alert.alert('Erro', errorMessage(e, 'Não foi possível carregar os exercícios.')))
            .finally(() => ativo && setLoading(false));
        return () => {
            ativo = false;
        };
    }, []);

    const exerciciosFiltrados = useMemo(() => {
        const termo = semAcento(busca).trim();
        if (!termo) return catalogo;
        return catalogo.filter((e) => semAcento(e.nome).includes(termo) || semAcento(e.grupoMuscular).includes(termo));
    }, [catalogo, busca]);

    const setValor = (codExercicio, campo, texto) =>
        setValores((atuais) => ({ ...atuais, [codExercicio]: { ...atuais[codExercicio], [campo]: texto } }));

    const adicionarExercicio = (exercicio) => {
        const { series = '', repeticoes = '', carga = '' } = valores[exercicio.id] || {};

        if (!inteiroPositivo(series) || !inteiroPositivo(repeticoes)) {
            Alert.alert('Atenção', 'Informe as séries e as repetições (números maiores que zero).');
            return;
        }
        const cargaNumero = carga.trim() === '' ? 0 : Number(carga.replace(',', '.'));
        if (Number.isNaN(cargaNumero) || cargaNumero < 0) {
            Alert.alert('Atenção', 'A carga precisa ser um número.');
            return;
        }

        setItens((atuais) => [
            ...atuais,
            {
                codExercicio: exercicio.id,
                nome: exercicio.nome,
                series: Number(series),
                repeticoes: Number(repeticoes),
                carga: cargaNumero,
            },
        ]);
        setValores((atuais) => ({ ...atuais, [exercicio.id]: {} }));
        setBusca('');
        setModalVisible(false);
    };

    const removerExercicio = (index) => setItens((atuais) => atuais.filter((_, i) => i !== index));

    const escolherFoto = async () => {
        const res = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.6, // fotos menores = envio mais rápido e dentro do limite do servidor
        });
        if (!res.canceled) setFoto(res.assets[0].uri);
    };

    const salvar = async () => {
        if (salvando) return;
        if (!nomeTreino.trim()) return Alert.alert('Atenção', 'Informe o nome do treino.');
        if (!grupoMuscular.trim()) return Alert.alert('Atenção', 'Informe o grupo muscular.');
        if (itens.length === 0) return Alert.alert('Atenção', 'Adicione pelo menos um exercício.');

        setSalvando(true);
        try {
            await salvarTreino({
                nomeTreino: nomeTreino.trim(),
                grupoMuscular: grupoMuscular.trim(),
                exercicios: itens.map(({ codExercicio, series, repeticoes, carga }) => ({ codExercicio, series, repeticoes, carga })),
                alunoId,
                fotoUri: foto,
            });
            Alert.alert('Sucesso', 'Treino salvo com sucesso!', [{ text: 'OK', onPress: onSalvo }]);
            setNomeTreino('');
            setGrupoMuscular('');
            setFoto(null);
            setItens([]);
        } catch (error) {
            Alert.alert('Erro', errorMessage(error, 'Erro ao salvar treino.'));
        } finally {
            setSalvando(false);
        }
    };

    return {
        // campos
        nomeTreino, setNomeTreino, grupoMuscular, setGrupoMuscular, foto, escolherFoto,
        // exercícios
        itens, removerExercicio, adicionarExercicio, exerciciosFiltrados, loading,
        busca, setBusca, valores, setValor,
        // modal e envio
        modalVisible, setModalVisible, salvar, salvando,
    };
}
