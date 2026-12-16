import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Header, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos, useTheme } from '../../theme/ThemeContext';
import { claro, escuro } from '../../theme/tokens';

/** Escolha do tema. A mudança vale na hora, em todo o app. O escuro é o padrão. */
export default function Temas({ navigation }) {
  const { mode, setMode, theme } = useTheme();
  const { s } = useEstilos((t) => ({
    corpo: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 10 },
    opcao: { width: '48%', borderRadius: 20, borderWidth: 2, borderColor: t.border, padding: 12, backgroundColor: t.card, alignItems: 'center' },
    ativa: { borderColor: t.primary },
    nome: { color: t.text, fontSize: 16, fontWeight: 'bold', marginTop: 12 },
    info: { color: t.muted, fontSize: 13, textAlign: 'center', paddingHorizontal: 30, marginTop: 24, lineHeight: 19 },
  }));

  // Miniatura desenhada com a própria paleta do tema
  const previa = (p) => (
    <View style={{ width: '100%', height: 170, borderRadius: 14, backgroundColor: p.bg, padding: 10, borderWidth: 1, borderColor: p.border }}>
      <View style={{ height: 14, width: '55%', borderRadius: 7, backgroundColor: p.text, opacity: 0.85, marginBottom: 10 }} />
      <View style={{ height: 44, borderRadius: 10, backgroundColor: p.card, borderWidth: 1, borderColor: p.border, marginBottom: 8, padding: 8 }}>
        <View style={{ height: 8, width: '70%', borderRadius: 4, backgroundColor: p.muted, opacity: 0.6 }} />
      </View>
      <View style={{ height: 30, borderRadius: 10, backgroundColor: p.primary, marginBottom: 8 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 'auto' }}>
        {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: i === 0 ? p.primary : p.muted, opacity: i === 0 ? 1 : 0.5 }} />)}
      </View>
    </View>
  );

  return (
    <Screen>
      <Header titulo="Tema" subtitulo="Escolha como o app aparece para você" onVoltar={() => navigation.goBack()} />
      <View style={s.corpo}>
        {[['escuro', 'Escuro', escuro], ['claro', 'Claro', claro]].map(([valor, nome, paleta]) => (
          <TouchableOpacity key={valor} style={[s.opcao, mode === valor && s.ativa]} onPress={() => setMode(valor)} activeOpacity={0.85}>
            {previa(paleta)}
            <Text style={s.nome}>{nome}</Text>
            <View style={{ height: 26, marginTop: 6 }}>
              {mode === valor ? <Icon name="checkmark-circle" size={24} color={theme.primary} /> : <Icon name="ellipse-outline" size={24} color={theme.borderStrong} />}
            </View>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={s.info}>O tema escuro é o padrão do app. A sua escolha fica salva neste aparelho.</Text>
    </Screen>
  );
}
