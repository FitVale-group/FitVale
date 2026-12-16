import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar, Loading, Screen, TelaComTeclado } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import { enviarMensagem, getMensagens } from '../../Services/chatService';
import { formatarHora, rotuloDia } from '../../utils/format';

const POLLING_MS = 3000;
const rotuloTipo = { instrutor: 'Instrutor', aluno: 'Aluno', sistema: 'Avisos e atendimento da academia' };

/** Uma conversa. As mensagens ficam salvas no servidor; a tela busca as novas a cada 3 segundos. */
export default function Conversa({ route, navigation }) {
  const { conversa } = route.params;
  const { theme, s } = useEstilos((t) => ({
    topo: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.border },
    voltar: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
    nome: { color: t.text, fontSize: 17, fontWeight: 'bold' },
    sub: { color: t.muted, fontSize: 12, marginTop: 1 },
    lista: { paddingHorizontal: 14, paddingVertical: 10 },
    dia: { alignSelf: 'center', backgroundColor: t.cardAlt, color: t.muted, fontSize: 12, fontWeight: '600', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginVertical: 10, overflow: 'hidden' },
    linha: { flexDirection: 'row', marginVertical: 3 },
    bolha: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18 },
    minha: { backgroundColor: t.primary, borderBottomRightRadius: 4 },
    outra: { backgroundColor: t.bubbleOther, borderBottomLeftRadius: 4 },
    textoMinha: { color: '#fff', fontSize: 15, lineHeight: 21 },
    textoOutra: { color: t.text, fontSize: 15, lineHeight: 21 },
    hora: { fontSize: 11, marginTop: 3, alignSelf: 'flex-end' },
    barra: { flexDirection: 'row', alignItems: 'flex-end', padding: 10, borderTopWidth: 1, borderTopColor: t.border, backgroundColor: t.surface },
    input: { flex: 1, backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: 22, color: t.text, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10, fontSize: 15, maxHeight: 110 },
    enviar: { width: 44, height: 44, borderRadius: 22, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
    vazio: { color: t.muted, textAlign: 'center', padding: 30, transform: [{ scaleY: -1 }] },
  }));

  const [mensagens, setMensagens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const ultimoId = useRef(0);

  const juntar = useCallback((novas) => {
    if (!novas.length) return;
    setMensagens((atuais) => {
      const ids = new Set(atuais.map((m) => m.id));
      const merged = [...atuais, ...novas.filter((m) => !ids.has(m.id))].sort((a, b) => a.id - b.id);
      ultimoId.current = merged[merged.length - 1].id;
      return merged;
    });
  }, []);

  // Busca o histórico ao abrir e as mensagens novas a cada poucos segundos (só com a tela aberta)
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      const buscar = async () => {
        try {
          const novas = await getMensagens(conversa.id, ultimoId.current);
          if (ativo) juntar(novas);
        } catch (e) {
          // sem internet por um instante: tenta de novo no próximo ciclo
        } finally {
          if (ativo) setCarregando(false);
        }
      };
      buscar();
      const timer = setInterval(buscar, POLLING_MS);
      return () => {
        ativo = false;
        clearInterval(timer);
      };
    }, [conversa.id, juntar])
  );

  async function enviar() {
    const msg = texto.trim();
    if (!msg || enviando) return;
    setEnviando(true);
    try {
      const criada = await enviarMensagem(conversa.id, msg);
      setTexto('');
      juntar([criada]);
    } catch (e) {
      // mantém o texto digitado para tentar de novo
    } finally {
      setEnviando(false);
    }
  }

  // Intercala o título do dia ("Hoje", "Ontem"...) e inverte a lista (a conversa começa de baixo)
  const itens = useMemo(() => {
    const out = [];
    let diaAnterior = '';
    mensagens.forEach((m) => {
      const dia = rotuloDia(m.criadoEm);
      if (dia !== diaAnterior) {
        out.push({ key: `d-${m.id}`, tipo: 'dia', dia });
        diaAnterior = dia;
      }
      out.push({ key: `m-${m.id}`, tipo: 'msg', m });
    });
    return out.reverse();
  }, [mensagens]);

  function renderItem({ item }) {
    if (item.tipo === 'dia') return <Text style={s.dia}>{item.dia}</Text>;
    const { m } = item;
    return (
      <View style={[s.linha, { justifyContent: m.minha ? 'flex-end' : 'flex-start' }]}>
        <View style={[s.bolha, m.minha ? s.minha : s.outra]}>
          <Text style={m.minha ? s.textoMinha : s.textoOutra}>{m.texto}</Text>
          <Text style={[s.hora, { color: m.minha ? 'rgba(255,255,255,0.75)' : theme.muted }]}>{formatarHora(m.criadoEm)}</Text>
        </View>
      </View>
    );
  }

  return (
    <Screen>
      <TelaComTeclado>
        <View style={s.topo}>
          <TouchableOpacity style={s.voltar} onPress={() => navigation.goBack()} accessibilityLabel="Voltar">
            <Icon name="chevron-back" size={26} color={theme.text} />
          </TouchableOpacity>
          <Avatar uri={conversa.contato.imagem} nome={conversa.contato.nome} tamanho={42} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={s.nome} numberOfLines={1}>{conversa.contato.nome}</Text>
            <Text style={s.sub}>{conversa.contato.descricao || rotuloTipo[conversa.contato.tipo] || ''}</Text>
          </View>
        </View>

        {carregando ? (
          <Loading />
        ) : (
          <FlatList
            style={{ flex: 1 }}
            data={itens}
            inverted
            keyExtractor={(i) => i.key}
            renderItem={renderItem}
            contentContainerStyle={s.lista}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={s.vazio}>Nenhuma mensagem ainda. Diga olá! 👋</Text>}
          />
        )}

        <View style={s.barra}>
          <TextInput
            style={s.input}
            placeholder="Digite uma mensagem"
            placeholderTextColor={theme.muted}
            value={texto}
            onChangeText={setTexto}
            multiline
            maxLength={1000}
          />
          <TouchableOpacity style={[s.enviar, !texto.trim() && { opacity: 0.5 }]} onPress={enviar} disabled={!texto.trim() || enviando} accessibilityLabel="Enviar">
            <Icon name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </TelaComTeclado>
    </Screen>
  );
}
