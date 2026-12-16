import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

/** Abre a galeria e devolve o endereço (uri) da foto escolhida, ou null se cancelou. */
export async function escolherFoto({ aspecto = [16, 9] } = {}) {
  const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permissao.granted) {
    Alert.alert('Permissão necessária', 'Libere o acesso às fotos nas configurações do aparelho para escolher uma imagem.');
    return null;
  }
  const resultado = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: aspecto,
    quality: 0.6, // fotos menores: o servidor aceita até 2 MB
  });
  return resultado.canceled ? null : resultado.assets[0].uri;
}
