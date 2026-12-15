import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
 container: {
    flex: 1,
    backgroundColor: '#18191E',
  },
  Navbar: {
    width: 393,
    height: 107,
    backgroundColor: "#6A11F5",
    justifyContent: "center",
    padding: 25
  },
  conteudo: {
    backgroundColor: "#c",
    height: 935,
    marginTop: 50,
    padding: 25,
  },
  textoTitulo: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#fff"
  },
  textoPerguntas: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#C0BEBE",
    marginTop: 11
  },
  input: {
    fontSize: 16,
    borderBottomWidth: 1,
    borderColor: '#fff',
    color: "#fff",
    fontWeight: "bold"
  },
  botao: {
    width: 237,
    height: 35,
    borderRadius: 50,
    backgroundColor: "#6a11f5",
    alignSelf: "center",
    marginTop: 30,
    alignItems: "center",
    justifyContent: "center"
  },
  textoBotao: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#fff"
  },
  textoNav: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#fff",
    top: 54
  },
  chat: {
    width: 40,
    height: 40,
    left: 225,
    top: 20
  },
  perfil: {
    width: 53,
    height: 53,
    left: 285,
    top: -25
  }  
});

export default styles;
