import React, { forwardRef } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import { useEstilos, useTheme } from '../theme/ThemeContext';
import { radius } from '../theme/tokens';

/** Fundo da tela + barra de status no tom certo. `semTopo` é para telas que já desenham o topo. */
export function Screen({ children, semTopo = false, style }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[{ flex: 1, backgroundColor: theme.bg, paddingTop: semTopo ? 0 : insets.top }, style]}>
      <StatusBar barStyle={theme.statusBar === 'light' ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      {children}
    </View>
  );
}

/** Tela com campos de texto: o teclado não cobre o conteúdo. */
export function TelaComTeclado({ children }) {
  return (
    // 'padding' nos dois sistemas: no Android atual (tela de ponta a ponta) o teclado
    // cobriria o campo de digitar se este comportamento fosse desligado.
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      {children}
    </KeyboardAvoidingView>
  );
}

/** Cabeçalho padrão: voltar, título, subtítulo e uma ação opcional à direita. */
export function Header({ titulo, subtitulo, onVoltar, direita }) {
  const { theme, s } = useEstilos((t) => ({
    linha: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14 },
    voltar: {
      width: 40, height: 40, borderRadius: 20, backgroundColor: t.cardAlt, alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    titulo: { color: t.text, fontSize: 24, fontWeight: 'bold' },
    sub: { color: t.muted, fontSize: 14, marginTop: 2 },
  }));
  return (
    <View style={s.linha}>
      {onVoltar ? (
        <TouchableOpacity style={s.voltar} onPress={onVoltar} accessibilityLabel="Voltar">
          <Icon name="chevron-back" size={22} color={theme.text} />
        </TouchableOpacity>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={s.titulo} numberOfLines={1}>{titulo}</Text>
        {subtitulo ? <Text style={s.sub} numberOfLines={2}>{subtitulo}</Text> : null}
      </View>
      {direita}
    </View>
  );
}

export function Card({ children, style, onPress, ...rest }) {
  const { s } = useEstilos((t) => ({
    card: { backgroundColor: t.card, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: t.border },
  }));
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[s.card, style]} {...rest}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[s.card, style]} {...rest}>{children}</View>;
}

/** Botão. variante: primario | secundario | suave | perigo */
export function Button({ titulo, onPress, variante = 'primario', icone, carregando, desabilitado, style, pequeno }) {
  const { theme, s } = useEstilos((t) => ({
    base: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 22,
    },
    pequeno: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: radius.sm },
    primario: { backgroundColor: t.primary },
    secundario: { borderWidth: 1.5, borderColor: t.primary },
    suave: { backgroundColor: t.primarySoft },
    perigo: { backgroundColor: t.dangerSoft },
    off: { opacity: 0.5 },
    texto: { fontSize: 16, fontWeight: 'bold' },
  }));
  const corTexto = { primario: theme.onPrimary, secundario: theme.text, suave: theme.accent, perigo: theme.danger }[variante];
  const inativo = desabilitado || carregando;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={inativo ? undefined : onPress}
      style={[s.base, s[variante], pequeno && s.pequeno, inativo && s.off, style]}
    >
      {carregando ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <>
          {icone ? <Icon name={icone} size={pequeno ? 16 : 20} color={corTexto} style={{ marginRight: 8 }} /> : null}
          <Text style={[s.texto, { color: corTexto }, pequeno && { fontSize: 14 }]}>{titulo}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

/** Etiqueta selecionável (filtros, opções da ficha). */
export function Chip({ titulo, ativo, onPress, icone }) {
  const { theme, s } = useEstilos((t) => ({
    chip: {
      flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill,
      borderWidth: 1, borderColor: t.borderStrong, backgroundColor: t.card, marginRight: 8, marginBottom: 8,
    },
    ativo: { backgroundColor: t.primary, borderColor: t.primary },
    texto: { color: t.textSoft, fontSize: 14, fontWeight: '600' },
  }));
  return (
    <TouchableOpacity onPress={onPress} style={[s.chip, ativo && s.ativo]} activeOpacity={0.8}>
      {icone ? <Icon name={icone} size={15} color={ativo ? theme.onPrimary : theme.muted} style={{ marginRight: 6 }} /> : null}
      <Text style={[s.texto, ativo && { color: theme.onPrimary }]}>{titulo}</Text>
    </TouchableOpacity>
  );
}

/** Pequeno selo de status. tom: primario | sucesso | aviso | perigo | neutro */
export function Badge({ titulo, tom = 'primario', icone }) {
  const { theme, s } = useEstilos((t) => ({
    b: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
    t: { fontSize: 12, fontWeight: '700' },
  }));
  const cores = {
    primario: [theme.primarySoft, theme.accent],
    sucesso: [theme.successSoft, theme.success],
    aviso: [theme.warningSoft, theme.warning],
    perigo: [theme.dangerSoft, theme.danger],
    neutro: [theme.cardAlt, theme.muted],
  }[tom];
  return (
    <View style={[s.b, { backgroundColor: cores[0] }]}>
      {icone ? <Icon name={icone} size={12} color={cores[1]} style={{ marginRight: 4 }} /> : null}
      <Text style={[s.t, { color: cores[1] }]}>{titulo}</Text>
    </View>
  );
}

const iniciais = (nome) =>
  String(nome || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

export function Avatar({ uri, nome, tamanho = 48, borda }) {
  const { theme } = useTheme();
  const base = {
    width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: theme.cardAlt,
    borderWidth: borda ? 2 : 0, borderColor: theme.primary, alignItems: 'center', justifyContent: 'center',
  };
  if (uri) return <Image source={{ uri }} style={base} />;
  return (
    <View style={base}>
      <Text style={{ color: theme.accent, fontWeight: 'bold', fontSize: tamanho / 2.6 }}>{iniciais(nome)}</Text>
    </View>
  );
}

export function Loading({ texto }) {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
      <ActivityIndicator size="large" color={theme.primary} />
      {texto ? <Text style={{ color: theme.muted, marginTop: 12, textAlign: 'center' }}>{texto}</Text> : null}
    </View>
  );
}

export function EmptyState({ icone = 'file-tray-outline', titulo, texto, acao, onAcao }) {
  const { theme } = useTheme();
  return (
    <View style={{ alignItems: 'center', padding: 30 }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: theme.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
        <Icon name={icone} size={34} color={theme.accent} />
      </View>
      <Text style={{ color: theme.text, fontSize: 18, fontWeight: 'bold', textAlign: 'center' }}>{titulo}</Text>
      {texto ? <Text style={{ color: theme.muted, fontSize: 14, marginTop: 6, textAlign: 'center', lineHeight: 20 }}>{texto}</Text> : null}
      {acao ? <Button titulo={acao} onPress={onAcao} style={{ marginTop: 18 }} /> : null}
    </View>
  );
}

/** Mostra a mensagem de erro de uma tela com botão para tentar de novo. */
export function ErroTela({ erro, onTentar }) {
  return (
    <EmptyState
      icone="cloud-offline-outline"
      titulo="Não foi possível carregar"
      texto={erro?.message || 'Verifique sua internet e tente novamente.'}
      acao="Tentar de novo"
      onAcao={onTentar}
    />
  );
}

export function SectionTitle({ titulo, destaque, acao, onAcao }) {
  const { s } = useEstilos((t) => ({
    linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 12 },
    t: { color: t.text, fontSize: 18, fontWeight: 'bold' },
    d: { color: t.accent },
    a: { color: t.accent, fontWeight: '600', fontSize: 14 },
  }));
  return (
    <View style={s.linha}>
      <Text style={s.t}>{titulo} {destaque ? <Text style={s.d}>{destaque}</Text> : null}</Text>
      {acao ? <TouchableOpacity onPress={onAcao}><Text style={s.a}>{acao}</Text></TouchableOpacity> : null}
    </View>
  );
}

/** Campo de texto com rótulo. */
export const Field = forwardRef(function Field({ label, erro, style, inputStyle, ...props }, ref) {
  const { theme, s } = useEstilos((t) => ({
    label: { color: t.textSoft, fontSize: 14, fontWeight: '600', marginBottom: 6 },
    input: {
      backgroundColor: t.input, borderWidth: 1, borderColor: t.borderStrong, borderRadius: radius.md,
      color: t.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16,
    },
    erro: { color: t.danger, fontSize: 12, marginTop: 4 },
  }));
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput
        ref={ref}
        placeholderTextColor={theme.muted}
        style={[s.input, props.multiline && { minHeight: 90, textAlignVertical: 'top' }, inputStyle]}
        {...props}
      />
      {erro ? <Text style={s.erro}>{erro}</Text> : null}
    </View>
  );
});

/** Abas de texto (ex.: Solicitações | Alunos). */
export function Segmented({ opcoes, valor, onChange }) {
  const { s } = useEstilos((t) => ({
    wrap: { flexDirection: 'row', backgroundColor: t.cardAlt, borderRadius: radius.md, padding: 4, marginHorizontal: 20, marginBottom: 14 },
    item: { flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center' },
    ativo: { backgroundColor: t.primary },
    txt: { color: t.muted, fontWeight: '700', fontSize: 14 },
    txtAtivo: { color: t.onPrimary },
  }));
  return (
    <View style={s.wrap}>
      {opcoes.map((o) => (
        <TouchableOpacity key={o.valor} style={[s.item, valor === o.valor && s.ativo]} onPress={() => onChange(o.valor)}>
          <Text style={[s.txt, valor === o.valor && s.txtAtivo]}>{o.titulo}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

/** Estrelas: só exibe, ou permite escolher se `onChange` for passado. */
export function Stars({ valor = 0, onChange, tamanho = 18 }) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const icone = <Icon name={n <= valor ? 'star' : 'star-outline'} size={tamanho} color={n <= valor ? theme.star : theme.borderStrong} />;
        return onChange ? (
          <TouchableOpacity key={n} onPress={() => onChange(n)} style={{ padding: 3 }}>{icone}</TouchableOpacity>
        ) : (
          <View key={n} style={{ marginRight: 2 }}>{icone}</View>
        );
      })}
    </View>
  );
}

/** Linha de lista com ícone, título, subtítulo e seta. */
export function ListRow({ icone, titulo, subtitulo, onPress, direita, perigo }) {
  const { theme, s } = useEstilos((t) => ({
    linha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16 },
    ic: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
    t: { color: t.text, fontSize: 16, fontWeight: '600' },
    sub: { color: t.muted, fontSize: 13, marginTop: 2 },
  }));
  const cor = perigo ? theme.danger : theme.accent;
  return (
    <TouchableOpacity style={s.linha} onPress={onPress} activeOpacity={0.7} disabled={!onPress}>
      {icone ? (
        <View style={[s.ic, { backgroundColor: perigo ? theme.dangerSoft : theme.primarySoft }]}>
          <Icon name={icone} size={20} color={cor} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[s.t, perigo && { color: theme.danger }]}>{titulo}</Text>
        {subtitulo ? <Text style={s.sub}>{subtitulo}</Text> : null}
      </View>
      {direita || (onPress ? <Icon name="chevron-forward" size={18} color={theme.muted} /> : null)}
    </TouchableOpacity>
  );
}

export function Divider() {
  const { theme } = useTheme();
  return <View style={{ height: 1, backgroundColor: theme.border, marginLeft: 68 }} />;
}
