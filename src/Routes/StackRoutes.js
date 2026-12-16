import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Loading, Screen } from '../components/ui';
import { getToken } from '../Services/session';

import MyTabs from './TabRoutes';
import Login from '../Screens/Entrar';
import ExercicioDetalhe from '../Screens/Treinos/ExercicioDetalhe';
import Conversa from '../Screens/Chat/Conversa';
import NovaConversa from '../Screens/Chat/NovaConversa';
import TreinoDetalhe from '../Screens/Treinos/TreinoDetalhe';
import TreinoEditor from '../Screens/Treinos/TreinoEditor';
import EscolherExercicio from '../Screens/Treinos/EscolherExercicio';
import Modelos from '../Screens/Treinos/Modelos';
import ModeloDetalhe from '../Screens/Treinos/ModeloDetalhe';
import FichaForm from '../Screens/Treinos/FichaForm';
import Solicitacao from '../Screens/Treinos/Solicitacao';
import FichaDetalhe from '../Screens/Instrutor/FichaDetalhe';
import AlunoTreinos from '../Screens/Instrutor/AlunoTreinos';
import AdminAviso from '../Screens/Admin/Aviso';
import Temas from '../Screens/Perfil/Temas';
import MeusDados from '../Screens/Perfil/MeusDados';
import AlterarSenha from '../Screens/Perfil/AlterarSenha';
import Ajuda from '../Screens/Perfil/Ajuda';
import Sobre from '../Screens/Perfil/Sobre';
import Feedback from '../Screens/Perfil/Feedback';

const Stack = createStackNavigator();

// [nome da rota, componente]. Todas as telas desenham o próprio cabeçalho.
const TELAS = [
  ['Login', Login],
  ['Main', MyTabs],
  ['ChatConversa', Conversa],
  ['NovaConversa', NovaConversa],
  ['TreinoDetalhe', TreinoDetalhe],
  ['TreinoEditor', TreinoEditor],
  ['EscolherExercicio', EscolherExercicio],
  ['ExercicioDetalhe', ExercicioDetalhe],
  ['Modelos', Modelos],
  ['ModeloDetalhe', ModeloDetalhe],
  ['FichaForm', FichaForm],
  ['Solicitacao', Solicitacao],
  ['FichaDetalhe', FichaDetalhe],
  ['AlunoTreinos', AlunoTreinos],
  ['AdminAviso', AdminAviso],
  ['Temas', Temas],
  ['MeusDados', MeusDados],
  ['AlterarSenha', AlterarSenha],
  ['Ajuda', Ajuda],
  ['Sobre', Sobre],
  ['Feedback', Feedback],
];

function StackRoutes() {
  const [inicial, setInicial] = useState(null);

  // Quem já fez login entra direto; se a sessão expirou, o primeiro pedido ao servidor volta para o login.
  useEffect(() => {
    getToken()
      .then((token) => setInicial(token ? 'Main' : 'Login'))
      .catch(() => setInicial('Login'));
  }, []);

  if (!inicial) {
    return <Screen><Loading /></Screen>;
  }

  return (
    <Stack.Navigator initialRouteName={inicial} screenOptions={{ headerShown: false }}>
      {TELAS.map(([name, component]) => (
        <Stack.Screen key={name} name={name} component={component} />
      ))}
    </Stack.Navigator>
  );
}

export default StackRoutes;
