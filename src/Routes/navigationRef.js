import { createNavigationContainerRef, CommonActions } from '@react-navigation/native';

/** Permite navegar de fora dos componentes (ex.: voltar ao login quando a sessão expira). */
export const navigationRef = createNavigationContainerRef();

export function resetToLogin() {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
  }
}
