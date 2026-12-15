import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon2 from "react-native-vector-icons/Entypo";
import { FontAwesome6 } from '@expo/vector-icons';
import Home from '../Screens/Home';
import Mountedworkouts from '../Screens/Workouts/MountedWorkouts/index';
import Pagamentos from '../Screens/Payments/index';
import Perfil from '../Screens/profile/index';
import Chat from '../Screens/Chat/index';
import { getTheme } from '../Services/session';

const Tab = createBottomTabNavigator();

function MyTabs({ navigation }) {
  const [escuro, setEscuro] = useState(false); // padrão do app: tema claro

  // Recarrega o tema sempre que a tela ganha foco (ex.: ao voltar da tela de Temas)
  useEffect(() => {
    const loadTheme = () => getTheme().then((tema) => setEscuro(tema === 'escuro'));
    loadTheme();
    return navigation.addListener('focus', loadTheme);
  }, [navigation]);

  const tabBarColor = escuro ? "#111827" : "#ffffff";
  const cordesativado = escuro ? "#8E8E8F" : "#000";

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: tabBarColor,
          borderTopColor: "transparent",
          paddingTop: 3,
          paddingBottom: 3,
        },
        tabBarActiveTintColor: "#6A11F5", // Cor ativa da tab
        tabBarInactiveTintColor: cordesativado, // Cor dos ícones inativos (pretos)
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={Home}
        options={{
          tabBarIcon: ({ size, color }) => <Icon2 name='home' size={size} color={color} />,
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Chat" 
        component={Chat}
        options={{
          tabBarIcon: ({ size, color }) => <Icon2 name='flow-branch' size={size} color={color} />,
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Treinos" 
        component={Mountedworkouts}
        options={{
          tabBarIcon: ({ size, color }) => <Icon2 name='book' size={size} color={color} />,
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Pagamentos" 
        component={Pagamentos}
        options={{
          tabBarIcon: ({ size, color }) => <FontAwesome6 name="dollar-sign" size={size} color={color} />,
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Perfil" 
        component={Perfil}
        options={{
          tabBarIcon: ({ size, color }) => <Icon2 name='user' size={size} color={color} />,
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}

export default MyTabs;
