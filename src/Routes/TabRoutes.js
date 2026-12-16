import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import { Loading, Screen } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import useSessao from '../hooks/useSessao';
import { getNaoLidas } from '../Services/chatService';
import { getStatusPagamento } from '../Services/pagamentoService';

import Home from '../Screens/Inicio';
import MeusTreinos from '../Screens/Treinos/MeusTreinos';
import PainelInstrutor from '../Screens/Instrutor/Painel';
import Conversas from '../Screens/Chat/Conversas';
import MinhaMensalidade from '../Screens/Pagamentos/MinhaMensalidade';
import Perfil from '../Screens/Perfil';
import PainelAdmin from '../Screens/Admin/Painel';
import PagamentosAdmin from '../Screens/Admin/Pagamentos';
import FeedbacksAdmin from '../Screens/Admin/Feedbacks';

const Tab = createBottomTabNavigator();

// [rota, componente, rótulo, ícone ativo, ícone inativo]
const ABAS = {
  aluno: [
    ['Inicio', Home, 'Início', 'home', 'home-outline'],
    ['Treinos', MeusTreinos, 'Treinos', 'barbell', 'barbell-outline'],
    ['Chat', Conversas, 'Chat', 'chatbubbles', 'chatbubbles-outline'],
    ['Pagamentos', MinhaMensalidade, 'Mensalidade', 'card', 'card-outline'],
    ['Perfil', Perfil, 'Perfil', 'person', 'person-outline'],
  ],
  instrutor: [
    ['Inicio', Home, 'Início', 'home', 'home-outline'],
    ['Treinos', PainelInstrutor, 'Treinos', 'barbell', 'barbell-outline'],
    ['Chat', Conversas, 'Chat', 'chatbubbles', 'chatbubbles-outline'],
    ['Perfil', Perfil, 'Perfil', 'person', 'person-outline'],
  ],
  admin: [
    ['Painel', PainelAdmin, 'Painel', 'grid', 'grid-outline'],
    ['Pagamentos', PagamentosAdmin, 'Pagamentos', 'card', 'card-outline'],
    ['Chat', Conversas, 'Chat', 'chatbubbles', 'chatbubbles-outline'],
    ['Feedbacks', FeedbacksAdmin, 'Feedbacks', 'star', 'star-outline'],
    ['Perfil', Perfil, 'Perfil', 'person', 'person-outline'],
  ],
};

/** Selo de mensagens não lidas na aba Chat (consulta o servidor a cada 15 segundos). */
function useNaoLidas() {
  const [total, setTotal] = useState(0);
  const ativo = useRef(true);
  const atualizar = useCallback(() => {
    getNaoLidas().then((r) => ativo.current && setTotal(r.total)).catch(() => {});
  }, []);
  useEffect(() => {
    ativo.current = true;
    atualizar();
    const timer = setInterval(atualizar, 15000);
    return () => {
      ativo.current = false;
      clearInterval(timer);
    };
  }, [atualizar]);
  return [total, atualizar];
}

/**
 * Aluno com mensalidade vencida só vê Mensalidade (com o código do dia) e Perfil, até a recepção confirmar.
 * Consulta o servidor ao abrir, a cada 15 segundos e ao trocar de aba. Devolve null enquanto não sabe.
 */
function useVencido(ehAluno) {
  const [vencido, setVencido] = useState(ehAluno ? null : false);
  const ativo = useRef(true);
  const atualizar = useCallback(() => {
    if (!ehAluno) return;
    getStatusPagamento()
      .then((r) => ativo.current && setVencido(r.status === 'vencido'))
      .catch(() => ativo.current && setVencido((v) => (v === null ? false : v)));
  }, [ehAluno]);
  useEffect(() => {
    ativo.current = true;
    atualizar();
    const timer = setInterval(atualizar, 15000);
    return () => {
      ativo.current = false;
      clearInterval(timer);
    };
  }, [atualizar]);
  return [vencido, atualizar];
}

/** Barra de abas do app. Cada tipo de usuário (aluno, instrutor, admin) vê as suas abas. */
export default function TabRoutes() {
  const { theme } = useTheme();
  const sessao = useSessao();
  const insets = useSafeAreaInsets();
  const [naoLidas, atualizarNaoLidas] = useNaoLidas();
  const [vencido, atualizarVencido] = useVencido(sessao?.userType === 'aluno');

  if (!sessao || vencido === null) {
    return <Screen><Loading /></Screen>;
  }
  let abas = ABAS[sessao.userType] || ABAS.aluno;
  if (vencido) {
    abas = abas.filter(([nome]) => nome === 'Pagamentos' || nome === 'Perfil');
  }

  return (
    <Tab.Navigator
      key={vencido ? 'vencido' : 'normal'}
      initialRouteName={vencido ? 'Pagamentos' : undefined}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.border,
          height: 58 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 6,
        },
        tabBarBadgeStyle: { backgroundColor: theme.primary, color: '#fff', fontSize: 11 },
      }}
      screenListeners={{ state: () => { atualizarNaoLidas(); atualizarVencido(); } }}
    >
      {abas.map(([nome, componente, rotulo, ativo, inativo]) => (
        <Tab.Screen
          key={nome}
          name={nome}
          component={componente}
          options={{
            tabBarLabel: rotulo,
            tabBarBadge: nome === 'Chat' && naoLidas > 0 ? (naoLidas > 99 ? '99+' : naoLidas) : undefined,
            tabBarIcon: ({ focused, color, size }) => <Icon name={focused ? ativo : inativo} size={size + 2} color={color} />,
          }}
        />
      ))}
    </Tab.Navigator>
  );
}
