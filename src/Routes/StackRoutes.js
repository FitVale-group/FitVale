import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MyTabs from './TabRoutes.js';
import Login from '../Screens/Login/index.js';
import Chat from "../Screens/Chat/index.js";
import Payments from '../Screens/Payments/index';
import Feedback from '../Screens/Feedback/index.js';
import { ChatView } from "../Views/Chat.js";

import WorkoutSolicitation from "../Screens/Workouts/Personal/treinoPersonal.js";
import WorkoutMontage from "../Screens/Workouts/Personal/MontageWorkouts/montagem_treino.js";
import WorkoutMontageAluno from "../Screens/Workouts/WorkoutMontage/montagem_treino.js";
import ResponseTechnicalSheet from "../Screens/Workouts/Personal/ResponseTechnicalSheet/index.js";
import Profile from "../Screens/profile/index.js";
import Themes from "../Screens/profile/Themes/index.js";
import TechnicalSheet from "../Screens/Workouts/TechnicalSheet/index.js";
import TechnicalSheet2 from "../Screens/Workouts/TechnicalSheet/index2.js";
import WaitingScreen from "../Screens/Workouts/TechnicalSheet/TelaEspera.js";
import Exercises from "../Screens/Workouts/Exercises/index.js";
import Personal from "../Screens/Personal/index.js";

const Stack = createStackNavigator();

// Todas as telas ficam sem cabeçalho nativo (cada tela desenha o seu)
const semCabecalho = { headerShown: false };

// [nome da rota, componente]
const TELAS = [
  ['Login', Login],
  ['Home', MyTabs],
  ['Chat', Chat],
  ['ChatView', ChatView],
  ['Payments', Payments],
  ['Feedback', Feedback],
  ['Profile', Profile],
  ['Themes', Themes],
  ['Personal', Personal],
  ['Exercises', Exercises],
  ['WorkoutMontageAluno', WorkoutMontageAluno],
  ['TechnicalSheet', TechnicalSheet],
  ['TechnicalSheet2', TechnicalSheet2],
  ['waitingScreen', WaitingScreen],
  // Telas do instrutor
  ['WorkoutSolicitation', WorkoutSolicitation],
  ['WorkoutMontage', WorkoutMontage],
  ['ResponseTechnicalSheet', ResponseTechnicalSheet],
];

function StackRoutes() {
  return (
    <Stack.Navigator initialRouteName="Login" screenOptions={semCabecalho}>
      {TELAS.map(([name, component]) => (
        <Stack.Screen key={name} name={name} component={component} />
      ))}
    </Stack.Navigator>
  );
}

export default StackRoutes;
