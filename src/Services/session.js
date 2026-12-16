import AsyncStorage from '@react-native-async-storage/async-storage';

/** Chaves do AsyncStorage em um só lugar (evita erro de digitação espalhado pelo app). */
const KEYS = {
  token: 'token',
  userId: 'userId',
  userType: 'userType',
  userName: 'userName',
  profileImage: 'profileImage',
  theme: 'theme',
};

/** Guarda o login no aparelho. `usuario` é o objeto devolvido pela API. */
export async function saveSession(token, usuario) {
  await AsyncStorage.multiSet([
    [KEYS.token, token],
    [KEYS.userId, String(usuario.id)],
    [KEYS.userType, usuario.tipo],
    [KEYS.userName, usuario.nome ?? ''],
    [KEYS.profileImage, usuario.imagem ?? ''],
  ]);
}

export async function getToken() {
  return AsyncStorage.getItem(KEYS.token);
}

export async function getSession() {
  const [[, token], [, userId], [, userType], [, userName], [, profileImage]] = await AsyncStorage.multiGet([
    KEYS.token,
    KEYS.userId,
    KEYS.userType,
    KEYS.userName,
    KEYS.profileImage,
  ]);
  return {
    token,
    userId: userId ? Number(userId) : null,
    userType,
    userName,
    profileImage: profileImage || null,
  };
}

/** Sai da conta, mas mantém a preferência de tema. */
export async function clearSession() {
  await AsyncStorage.multiRemove([KEYS.token, KEYS.userId, KEYS.userType, KEYS.userName, KEYS.profileImage]);
}

export async function getTheme() {
  // Padrão do app: tema escuro
  return (await AsyncStorage.getItem(KEYS.theme)) || 'escuro';
}

export async function setTheme(theme) {
  await AsyncStorage.setItem(KEYS.theme, theme);
}
