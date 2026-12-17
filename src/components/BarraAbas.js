import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEstilos } from '../theme/ThemeContext';

/**
 * Barra de abas flutuante, em formato de pílula: a aba ativa ganha um fundo roxo suave.
 * Usada no lugar da barra padrão do React Navigation (veja Routes/TabRoutes.js).
 */
export default function BarraAbas({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const { theme, s } = useEstilos((t) => ({
    fora: { backgroundColor: t.bg, paddingHorizontal: 24, paddingTop: 8 },
    pilula: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
      backgroundColor: t.surface, borderRadius: 32, borderWidth: 1, borderColor: t.borderStrong,
      paddingVertical: 8, paddingHorizontal: 6,
      shadowColor: '#000', shadowOpacity: t.mode === 'claro' ? 0.1 : 0.4, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 8,
    },
    item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    miolo: { alignItems: 'center', justifyContent: 'center', borderRadius: 24, paddingVertical: 6, minWidth: 56, paddingHorizontal: 8 },
    miolo_on: { backgroundColor: t.primarySoft },
    rotulo: { fontSize: 10, fontWeight: '700', marginTop: 2 },
    selo: { position: 'absolute', top: -4, right: -9, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
    seloTxt: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  }));
  const ativa = theme.mode === 'claro' ? theme.primary : theme.accent;

  return (
    <View style={[s.fora, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={s.pilula}>
        {state.routes.map((route, i) => {
          const { options } = descriptors[route.key];
          const focada = state.index === i;
          const cor = focada ? ativa : theme.muted;

          function aoTocar() {
            const evento = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focada && !evento.defaultPrevented) navigation.navigate(route.name);
          }

          return (
            <TouchableOpacity key={route.key} style={s.item} onPress={aoTocar} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={options.tabBarLabel}>
              <View style={[s.miolo, focada && s.miolo_on]}>
                <View>
                  {options.tabBarIcon?.({ focused: focada, color: cor, size: 22 })}
                  {options.tabBarBadge ? (
                    <View style={s.selo}><Text style={s.seloTxt}>{options.tabBarBadge}</Text></View>
                  ) : null}
                </View>
                <Text style={[s.rotulo, { color: cor }]} numberOfLines={1}>{options.tabBarLabel}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
