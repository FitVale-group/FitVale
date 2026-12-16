import React, { useState } from 'react';
import { Image, View } from 'react-native';
import Icon from './Icon';

// Cada grupo muscular tem uma cor e um ícone próprios (usados quando o exercício não tem foto).
const GRUPOS = {
  Peito: { icone: 'fitness', cor: '#f97316' },
  Costas: { icone: 'body', cor: '#38bdf8' },
  Bíceps: { icone: 'barbell', cor: '#a855f7' },
  Tríceps: { icone: 'barbell', cor: '#ec4899' },
  Ombros: { icone: 'barbell', cor: '#eab308' },
  Pernas: { icone: 'walk', cor: '#22c55e' },
  Glúteos: { icone: 'walk', cor: '#f43f5e' },
  Abdômen: { icone: 'body', cor: '#14b8a6' },
  Cardio: { icone: 'bicycle', cor: '#ef4444' },
  'Corpo todo': { icone: 'flash', cor: '#7c3aed' },
};

export const corDoGrupo = (grupo) => (GRUPOS[grupo] || { cor: '#7c3aed' }).cor;

/** Miniatura do exercício: a foto, se existir; senão um ícone colorido do grupo muscular. */
export default function ExerciseThumb({ imagemUrl, grupo, tamanho = 56, raio = 14 }) {
  const g = GRUPOS[grupo] || { icone: 'barbell', cor: '#7c3aed' };
  const [falhou, setFalhou] = useState(false);
  if (imagemUrl && !falhou) {
    return (
      <Image
        source={{ uri: imagemUrl }}
        onError={() => setFalhou(true)}
        style={{ width: tamanho, height: tamanho, borderRadius: raio, backgroundColor: '#fff' }}
        resizeMode="cover"
      />
    );
  }
  return (
    <View
      style={{
        width: tamanho, height: tamanho, borderRadius: raio, backgroundColor: `${g.cor}26`,
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Icon name={g.icone} size={tamanho * 0.5} color={g.cor} />
    </View>
  );
}
