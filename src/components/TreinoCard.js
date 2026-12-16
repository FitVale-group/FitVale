import React from 'react';
import { Image, Text, View } from 'react-native';
import { Badge, Card } from './ui';
import Icon from './Icon';
import ExerciseThumb from './ExerciseThumb';
import { useEstilos } from '../theme/ThemeContext';

/** Cartão de um treino (lista "Meus treinos" e treinos de um aluno). */
export default function TreinoCard({ treino, onPress }) {
  const { theme, s } = useEstilos((t) => ({
    topo: { flexDirection: 'row', alignItems: 'center' },
    capa: { width: 64, height: 64, borderRadius: 16, marginRight: 14 },
    nome: { color: t.text, fontSize: 17, fontWeight: 'bold' },
    grupo: { color: t.muted, fontSize: 13, marginTop: 2 },
    rodape: { flexDirection: 'row', alignItems: 'center', marginTop: 12, flexWrap: 'wrap' },
    info: { color: t.accent, fontSize: 13, fontWeight: '600', marginRight: 12 },
    previa: { flexDirection: 'row', marginTop: 12 },
  }));

  const previa = treino.exercicios.slice(0, 4);
  return (
    <Card onPress={onPress} style={{ marginBottom: 12 }}>
      <View style={s.topo}>
        {treino.imagemUrl ? (
          <Image source={{ uri: treino.imagemUrl }} style={s.capa} />
        ) : (
          <View style={{ marginRight: 14 }}>
            <ExerciseThumb grupo={(treino.grupoMuscular || '').split(' · ')[0]} tamanho={64} raio={16} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={s.nome} numberOfLines={2}>{treino.nome}</Text>
          {treino.grupoMuscular ? <Text style={s.grupo}>{treino.grupoMuscular}</Text> : null}
        </View>
        <Icon name="chevron-forward" size={20} color={theme.muted} />
      </View>

      {previa.length > 0 ? (
        <View style={s.previa}>
          {previa.map((e) => (
            <View key={e.id} style={{ marginRight: 8 }}>
              <ExerciseThumb imagemUrl={e.imagemUrl} grupo={e.grupoMuscular} tamanho={38} raio={10} />
            </View>
          ))}
          {treino.exercicios.length > 4 ? (
            <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: theme.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: theme.muted, fontWeight: 'bold', fontSize: 12 }}>+{treino.exercicios.length - 4}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={s.rodape}>
        <Text style={s.info}>{treino.totalExercicios} exercício{treino.totalExercicios === 1 ? '' : 's'}</Text>
        {treino.origem === 'instrutor' ? (
          <Badge titulo={`Instrutor${treino.instrutorNome ? ` · ${treino.instrutorNome.split(' ')[0]}` : ''}`} icone="ribbon-outline" />
        ) : (
          <Badge titulo="Montado por você" tom="neutro" icone="person-outline" />
        )}
      </View>
    </Card>
  );
}
