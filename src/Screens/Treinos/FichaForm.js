import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Button, Chip, Field, Header, Screen, TelaComTeclado } from '../../components/ui';
import { useEstilos } from '../../theme/ThemeContext';
import { enviarFicha, getMinhaFicha } from '../../Services/fichaService';
import { getInstrutores } from '../../Services/usuarioService';
import { errorMessage } from '../../Services/api';
import { nomeCurto } from '../../utils/format';

const OBJETIVOS = ['Hipertrofia', 'Emagrecimento', 'Condicionamento', 'Força', 'Saúde e bem-estar'];
const DIAS = ['2 dias por semana', '3 dias por semana', '4 dias por semana', '5 dias por semana', '6 dias por semana'];
const EXPERIENCIA = ['Iniciante', 'Intermediário', 'Avançado'];
const PREFERENCIA = ['Musculação', 'Cardio', 'Funcional', 'Musculação e cardio'];
const CONDICIONAMENTO = ['Baixo', 'Regular', 'Bom', 'Excelente'];
const HABITOS = ['Sedentário', 'Pouco ativo', 'Ativo', 'Muito ativo'];

/** Pedido de treino: o aluno responde a ficha técnica e (se quiser) escolhe um instrutor de preferência. */
export default function FichaForm({ navigation }) {
  const { s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    intro: { color: t.muted, fontSize: 14, lineHeight: 20, marginBottom: 6 },
    titulo: { color: t.text, fontSize: 15, fontWeight: '700', marginTop: 10, marginBottom: 10 },
    linha: { flexDirection: 'row', flexWrap: 'wrap' },
    dupla: { flexDirection: 'row' },
  }));

  const [f, setF] = useState({
    altura: '', peso: '', objetivos: '', diasTreino: '', experiencia: '', preferencia: '',
    nivelCondicionamento: '', habitos: '', restricoes: '', comentarios: '',
  });
  const [preferidoId, setPreferidoId] = useState(null);
  const [instrutores, setInstrutores] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const set = (campo) => (valor) => setF((a) => ({ ...a, [campo]: valor }));

  useEffect(() => {
    getInstrutores().then(setInstrutores).catch(() => {});
    // reaproveita altura e peso do pedido anterior
    getMinhaFicha()
      .then((anterior) => anterior && setF((a) => ({ ...a, altura: anterior.altura || '', peso: anterior.peso || '' })))
      .catch(() => {});
  }, []);

  const opcoes = (lista, campo) => (
    <View style={s.linha}>
      {lista.map((o) => <Chip key={o} titulo={o} ativo={f[campo] === o} onPress={() => set(campo)(f[campo] === o ? '' : o)} />)}
    </View>
  );

  async function enviar() {
    const faltando = [
      [f.objetivos, 'o seu objetivo'], [f.diasTreino, 'quantos dias você vai treinar'], [f.experiencia, 'a sua experiência'],
      [f.altura.trim(), 'a altura'], [f.peso.trim(), 'o peso'],
    ].find(([valor]) => !valor);
    if (faltando) return Alert.alert('Falta pouco', `Informe ${faltando[1]}.`);

    setEnviando(true);
    try {
      await enviarFicha({ ...f, altura: f.altura.trim(), peso: f.peso.trim(), preferidoId: preferidoId || undefined });
      navigation.replace('Solicitacao');
    } catch (e) {
      Alert.alert('Não foi possível enviar', errorMessage(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Screen>
      <Header titulo="Pedir um treino" subtitulo="Responda a ficha técnica" onVoltar={() => navigation.goBack()} />
      <TelaComTeclado>
        <ScrollView contentContainerStyle={s.corpo} keyboardShouldPersistTaps="handled">
          <Text style={s.intro}>
            Um instrutor vai ler a sua ficha, assumir o pedido, conversar com você pelo chat e montar um treino na sua conta.
          </Text>

          <Text style={s.titulo}>Qual é o seu objetivo?</Text>
          {opcoes(OBJETIVOS, 'objetivos')}
          <Text style={s.titulo}>Quantos dias por semana você pode treinar?</Text>
          {opcoes(DIAS, 'diasTreino')}
          <Text style={s.titulo}>Sua experiência com treino</Text>
          {opcoes(EXPERIENCIA, 'experiencia')}

          <View style={[s.dupla, { marginTop: 10 }]}>
            <Field label="Altura (cm)" value={f.altura} onChangeText={set('altura')} keyboardType="number-pad" placeholder="176" maxLength={6} style={{ flex: 1, marginRight: 10 }} />
            <Field label="Peso (kg)" value={f.peso} onChangeText={set('peso')} keyboardType="decimal-pad" placeholder="76" maxLength={6} style={{ flex: 1 }} />
          </View>

          <Text style={s.titulo}>O que você prefere? (opcional)</Text>
          {opcoes(PREFERENCIA, 'preferencia')}
          <Text style={s.titulo}>Condicionamento físico atual (opcional)</Text>
          {opcoes(CONDICIONAMENTO, 'nivelCondicionamento')}
          <Text style={s.titulo}>Como é a sua rotina? (opcional)</Text>
          {opcoes(HABITOS, 'habitos')}

          <Field label="Lesões ou restrições (opcional)" value={f.restricoes} onChangeText={set('restricoes')} placeholder="Ex.: dor no joelho, hipertensão..." maxLength={250} multiline style={{ marginTop: 10 }} />
          <Field label="Algo mais que o instrutor deva saber? (opcional)" value={f.comentarios} onChangeText={set('comentarios')} maxLength={250} multiline />

          <Text style={s.titulo}>Instrutor de preferência (opcional)</Text>
          <View style={s.linha}>
            <Chip titulo="Qualquer um" ativo={preferidoId === null} onPress={() => setPreferidoId(null)} />
            {instrutores.map((i) => (
              <Chip key={i.id} titulo={nomeCurto(i.nome)} ativo={preferidoId === i.id} onPress={() => setPreferidoId(i.id)} />
            ))}
          </View>

          <Button titulo="Enviar pedido" icone="send" carregando={enviando} onPress={enviar} style={{ marginTop: 16 }} />
        </ScrollView>
      </TelaComTeclado>
    </Screen>
  );
}
