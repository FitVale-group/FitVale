import React from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { Badge, Card, ErroTela, Header, Loading, Screen, SectionTitle } from '../../components/ui';
import Icon from '../../components/Icon';
import { useEstilos } from '../../theme/ThemeContext';
import useCarregar from '../../hooks/useCarregar';
import { getStatusPagamento } from '../../Services/pagamentoService';
import { diasAte, formatarData, mesAno } from '../../utils/format';

const VISUAL = {
  pago: { icone: 'checkmark-circle', titulo: 'Mensalidade em dia', tom: 'sucesso', rotulo: 'Pago' },
  pendente: { icone: 'time', titulo: 'Mensalidade pendente', tom: 'aviso', rotulo: 'Pendente' },
  vencido: { icone: 'alert-circle', titulo: 'Mensalidade vencida', tom: 'perigo', rotulo: 'Vencido' },
};

/** Mensalidade do aluno. O pagamento é feito na academia; a administração dá o "ok" e aparece aqui. */
export default function MinhaMensalidade() {
  const { theme, s } = useEstilos((t) => ({
    corpo: { paddingHorizontal: 20, paddingBottom: 40 },
    status: { alignItems: 'center', paddingVertical: 26 },
    statusTitulo: { color: t.text, fontSize: 22, fontWeight: 'bold', marginTop: 12 },
    statusSub: { color: t.muted, fontSize: 14, marginTop: 6, textAlign: 'center', lineHeight: 20 },
    codigoBox: { alignItems: 'center', backgroundColor: t.primarySoft, borderRadius: 16, paddingVertical: 16, marginTop: 14 },
    codigoRotulo: { color: t.muted, fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 6 },
    codigo: { color: t.accent, fontSize: 32, fontWeight: 'bold', letterSpacing: 4 },
    codigoSub: { color: t.muted, fontSize: 13, marginTop: 6, textAlign: 'center', paddingHorizontal: 16, lineHeight: 18 },
    linha: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
    rotulo: { color: t.muted, fontSize: 14 },
    valor: { color: t.text, fontSize: 14, fontWeight: '600' },
    hist: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: t.border },
    histMes: { color: t.text, fontSize: 15, fontWeight: '600' },
    histData: { color: t.muted, fontSize: 12, marginTop: 2 },
  }));
  const { dados, erro, carregando, atualizando, recarregar } = useCarregar(getStatusPagamento);

  const v = dados ? VISUAL[dados.status] : null;
  const dias = dados ? diasAte(dados.proximoVencimento) : null;
  const corStatus = dados ? { sucesso: theme.success, aviso: theme.warning, perigo: theme.danger }[v.tom] : theme.muted;

  return (
    <Screen>
      <Header titulo="Mensalidade" subtitulo="Acompanhe o seu plano na FitVale" />
      {carregando ? (
        <Loading />
      ) : erro && !dados ? (
        <ErroTela erro={erro} onTentar={recarregar} />
      ) : (
        <ScrollView
          contentContainerStyle={s.corpo}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={recarregar} tintColor={theme.primary} colors={[theme.primary]} />}
        >
          <Card>
            <View style={s.status}>
              <Icon name={v.icone} size={64} color={corStatus} />
              <Text style={s.statusTitulo}>{v.titulo}</Text>
              <Text style={s.statusSub}>
                {dados.status === 'pago' && dias !== null
                  ? dias > 0 ? `Próximo vencimento em ${dias} dia${dias === 1 ? '' : 's'} (${formatarData(dados.proximoVencimento)}).` : `Vence hoje (${formatarData(dados.proximoVencimento)}).`
                  : dados.status === 'pendente'
                  ? 'Passou do prazo da mensalidade. Informe o código abaixo na recepção para regularizar antes que o acesso seja limitado.'
                  : 'Seus treinos e o chat ficam bloqueados até a recepção confirmar o pagamento. Informe o código abaixo na recepção.'}
              </Text>
            </View>
            <View style={s.codigoBox}>
              <Text style={s.codigoRotulo}>SEU CÓDIGO DE HOJE</Text>
              <Text style={s.codigo}>{`${dados.codigo.slice(0, 3)} ${dados.codigo.slice(3)}`}</Text>
              <Text style={s.codigoSub}>Informe este código na recepção ao pagar: a administração dá o “ok” e a mensalidade aparece aqui como paga. O código muda todo dia (este vale até hoje, {formatarData(dados.codigoData)}) e só aparece no seu aplicativo.</Text>
            </View>
          </Card>

          <Card style={{ marginTop: 14 }}>
            <View style={s.linha}><Text style={s.rotulo}>Situação</Text><Badge titulo={v.rotulo} tom={v.tom} /></View>
            <View style={s.linha}><Text style={s.rotulo}>Último pagamento</Text><Text style={s.valor}>{dados.pagamentoData ? formatarData(dados.pagamentoData) : 'Nenhum registrado'}</Text></View>
            <View style={s.linha}><Text style={s.rotulo}>Próximo vencimento</Text><Text style={s.valor}>{dados.proximoVencimento ? formatarData(dados.proximoVencimento) : '-'}</Text></View>
          </Card>

          <SectionTitle titulo="Histórico" />
          <Card style={{ paddingVertical: 4 }}>
            {dados.historico.length === 0 ? (
              <Text style={{ color: theme.muted, paddingVertical: 14 }}>Nenhum pagamento confirmado ainda.</Text>
            ) : (
              dados.historico.map((p, i) => (
                <View key={p.id} style={[s.hist, i === dados.historico.length - 1 && { borderBottomWidth: 0 }]}>
                  <Icon name="checkmark-circle" size={22} color={theme.success} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={s.histMes}>{mesAno(`${p.referencia}-01`)}</Text>
                    <Text style={s.histData}>Confirmado em {formatarData(p.dataPagamento)}</Text>
                  </View>
                  <Badge titulo="Pago" tom="sucesso" />
                </View>
              ))
            )}
          </Card>
        </ScrollView>
      )}
    </Screen>
  );
}
