import { Platform, StatusBar, StyleSheet } from 'react-native';

const ROXO_PRINCIPAL = '#6A11F5';

export const paletas = {
  claro: {
    background: '#FFFFFF',
    fitColor: '#000000',
    text: '#111827',
    subtext: '#6B7280',
    label: '#1F2937',
    inputBg: '#F9FAFB',
    inputBorder: '#D1D5DB',
    placeholder: '#9CA3AF',
    primary: ROXO_PRINCIPAL,
    link: ROXO_PRINCIPAL,
    toggleBg: '#F3F4F6',
    toggleBorder: '#E5E7EB',
    toggleIcon: '#111827',
    iconMuted: '#6B7280',
    error: '#EF4444',
    statusBar: 'dark-content',
  },
  escuro: {
    background: '#0A0C12',
    fitColor: '#FFFFFF',
    text: '#F9FAFB',
    subtext: '#9CA3AF',
    label: '#E5E7EB',
    inputBg: '#121520',
    inputBorder: '#262B3D',
    placeholder: '#6B7280',
    primary: ROXO_PRINCIPAL,
    link: '#8F4BFF',
    toggleBg: '#161A28',
    toggleBorder: '#262B3D',
    toggleIcon: '#F3F4F6',
    iconMuted: '#9CA3AF',
    error: '#F87171',
    statusBar: 'light-content',
  },
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
  },
  keyboardView: {
    flex: 1,
  },
  topBar: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 12,
    alignItems: 'flex-end',
  },
  themeToggle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 48,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 36,
  },
  brand: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandVale: {
    color: ROXO_PRINCIPAL,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
  },
  form: {
    width: '100%',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  passwordContainer: {
    width: '100%',
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    paddingLeft: 14,
    paddingRight: 8,
    fontSize: 15,
  },
  eyeButton: {
    paddingHorizontal: 14,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 12,
    marginTop: 5,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 2,
    marginBottom: 20,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '600',
  },
  loginButton: {
    width: '100%',
    height: 50,
    borderRadius: 10,
    backgroundColor: ROXO_PRINCIPAL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default styles;
