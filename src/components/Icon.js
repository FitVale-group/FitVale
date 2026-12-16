import React from 'react';
import { Ionicons } from '@expo/vector-icons';

/** Ícone único do app (Ionicons, vem junto com o Expo e carrega a fonte sozinho). */
export default function Icon({ name, size = 22, color = '#fff', style }) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}
