import React, { useState, useEffect } from 'react';
import { Text, View, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import Dolar from "../../../assets/dolar.png";
import ImgPendente from "../../../assets/pendente.png";
import ImgPago from "../../../assets/pago.png";
import ImgVencido from "../../../assets/vencido.png";
import styleClaro from './styleClaro';
import styleEscuro from './styleEscuro';
import useThemeStyle from '../../hooks/useThemeStyle';
import { getStatusPagamento } from '../../Services/pagamentoService';
import { errorMessage } from '../../Services/api';
import { parseDataISO } from '../../utils/format';

// Cada aba mostra os pagamentos de um status
const ABAS = {
  pendente: { status: 'pendente', imagem: ImgPendente, estiloImagem: 'ImgPendente', vazio: 'Não há nenhum pagamento pendente' },
  pagos: { status: 'pago', imagem: ImgPago, estiloImagem: 'ImgPago', vazio: 'Não há nenhum pagamento pago' },
  vencidos: { status: 'vencido', imagem: ImgVencido, estiloImagem: 'ImgVencido', vazio: 'Não há nenhum pagamento vencido' },
};

const formatarMesAno = (data) => {
  const dataObj = parseDataISO(data);
  if (!dataObj) return '';
  return new Intl.DateTimeFormat('pt-BR', { month: 'short', year: 'numeric' }).format(dataObj);
};

const PagamentosScreen = ({ navigation }) => {
  const styles = useThemeStyle(styleClaro, styleEscuro);
  const [pagamentos, setPagamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [focusedButton, setFocusedButton] = useState('pendente'); // Botão selecionado

  // Recarrega sempre que a aba ganha foco (o status é recalculado pelo servidor)
  useEffect(() => {
    let ativo = true;
    const carregar = async () => {
      try {
        const data = await getStatusPagamento();
        if (ativo) setPagamentos(data ? [data] : []);
      } catch (error) {
        if (ativo) {
          setPagamentos([]);
          Alert.alert('Erro', errorMessage(error, 'Não foi possível carregar seus pagamentos.'));
        }
      } finally {
        if (ativo) setLoading(false);
      }
    };

    carregar();
    const unsubscribe = navigation.addListener('focus', carregar);
    return () => {
      ativo = false;
      unsubscribe();
    };
  }, [navigation]);

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator size="large" color="#0000ff" />;
    }

    const aba = ABAS[focusedButton];
    if (!aba) return null;

    const doStatus = pagamentos.filter((p) => p.status === aba.status);

    if (doStatus.length === 0) {
      return (
        <View style={styles.emptyStateContainer}>
          <View style={styles.emptyStateBox}>
            <Image source={Dolar} />
          </View>
          <Text style={styles.emptyStateText}>{aba.vazio}</Text>
        </View>
      );
    }

    return doStatus.map((pagamento, index) => (
      <View key={index} style={styles.Conteudo}>
        <View style={styles.card}>
          <Image style={styles[aba.estiloImagem]} source={aba.imagem} />
          <View style={{ flexDirection: "column" }}>
            <Text style={styles.text}>Mensalidade Ref: {formatarMesAno(pagamento.pagamentoData)}</Text>
            <Text style={styles.text}>Musculação</Text>
          </View>
        </View>
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      <View style={styles.Navbar}>
        <Text style={styles.textoNav}>Pagamentos</Text>
        
        <View style={styles.paymentStatusContainer}>



          <TouchableOpacity 
            onPress={() => setFocusedButton('pendente')} 
            style={[
              styles.butao, 
              focusedButton === 'pendente' && styles.FocuNobutao // Aplica o estilo se estiver focado
            ]}
          >
            <Text style={[styles.paymentOptionText, focusedButton === 'pendente' && styles.activeButtonText]}>
              Pendente
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => setFocusedButton('pagos')} 
            style={[
              styles.butao, 
              focusedButton === 'pagos' && styles.FocuNobutao // Aplica o estilo se estiver focado
            ]}
          >
            <Text style={[styles.paymentOptionText, focusedButton === 'pagos' && styles.activeButtonText]}>
              Pagos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => setFocusedButton('vencidos')} 
            style={[
              styles.butao, 
              focusedButton === 'vencidos' && styles.FocuNobutao // Aplica o estilo se estiver focado
            ]}
          >
            <Text style={[styles.paymentOptionText, focusedButton === 'vencidos' && styles.activeButtonText]}>
              Vencidos
            </Text>
          </TouchableOpacity>
        </View>
        
      </View>

      {renderContent()}
    </View>
  );
};

export default PagamentosScreen;
