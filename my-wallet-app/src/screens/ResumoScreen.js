import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';
import PieChart from '../components/PieChart';

const CATEGORIA_ICONS = {
  'Alimentação': '🍔',
  'Transporte': '🚗',
  'Saúde': '💊',
  'Lazer': '🎬',
  'Educação': '📚',
  'Moradia': '🏠',
  'Vestuário': '👕',
  'Tecnologia': '💻',
  'Outros': '📦',
};

export default function ResumoScreen() {
  const { theme } = useTheme();
  const [resumo, setResumo] = useState(null);
  const [gastos, setGastos] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const s = makeStyles(theme);

  // ─── Sub Components (Internal) ──────────────────────────

  function CardResumo({ label, valor, icon, color }) {
    return (
      <View style={[s.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={s.cardIcon}>{icon}</Text>
        <Text style={[s.cardLabel, { color: theme.textSecondary }]}>{label}</Text>
        <Text style={[s.cardValor, { color }]}>
          R$ {parseFloat(valor || 0).toFixed(2)}
        </Text>
      </View>
    );
  }

  function GastoItem({ item, onDelete }) {
    const icon = CATEGORIA_ICONS[item.categoria] || '📦';
    const isCredito = item.tipo === 'credito';
    const data = new Date(item.data);
    const dataStr = data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

    return (
      <View style={[s.gastoItem, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[s.gastoIconContainer, { backgroundColor: theme.surfaceAlt }]}>
          <Text style={s.gastoIcon}>{icon}</Text>
        </View>
        <View style={s.gastoInfo}>
          <Text style={[s.gastoCategoria, { color: theme.text }]}>{item.categoria}</Text>
          <View style={s.gastoMeta}>
            <View
              style={[
                s.gastoBadge,
                { backgroundColor: isCredito ? theme.credito + '20' : theme.debito + '20' },
              ]}
            >
              <Text style={[s.gastoBadgeText, { color: isCredito ? theme.credito : theme.debito }]}>
                {isCredito ? '💳 Crédito' : '💰 Débito'}
              </Text>
            </View>
            <Text style={[s.gastoData, { color: theme.textMuted }]}>{dataStr}</Text>
          </View>
          {item.descricao ? (
            <Text style={[s.gastoDesc, { color: theme.textMuted }]} numberOfLines={1}>
              {item.descricao}
            </Text>
          ) : null}
        </View>
        <View style={s.gastoRight}>
          <Text style={[s.gastoValor, { color: theme.text }]}>
            R$ {parseFloat(item.valor).toFixed(2)}
          </Text>
          <TouchableOpacity onPress={() => onDelete(item.id)} style={s.deleteBtn}>
            <Ionicons name="trash-outline" size={16} color={theme.danger} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ─── Logic ────────────────────────────────────────────────

  async function carregar() {
    setError(false);
    try {
      const [resumoRes, gastosRes] = await Promise.all([api.getResumo(), api.getGastos()]);
      if (resumoRes.success) setResumo(resumoRes.data);
      if (gastosRes.success) setGastos(gastosRes.data);
    } catch {
      setError(true);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await carregar();
    setRefreshing(false);
  }

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  async function deletar(id) {
    Alert.alert('Deletar gasto', 'Tem certeza que deseja remover este gasto?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Deletar',
        style: 'destructive',
        onPress: async () => {
          await api.deletarGasto(id);
          await carregar();
        },
      },
    ]);
  }

  async function limparTudo() {
    Alert.alert('Limpar todos os gastos', 'Isso irá zerar todos os seus registros de gastos. Esta ação não pode ser desfeita. Continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar Tudo',
        style: 'destructive',
        onPress: async () => {
            try {
              const res = await api.limparTodosGastos();
              if (res.success) {
                await carregar();
                Alert.alert('✅ Sucesso', 'Todos os gastos foram removidos.');
              } else {
                Alert.alert('❌ Erro', res.error || 'Não foi possível limpar os gastos.');
              }
            } catch (err) {
              Alert.alert('📡 Erro de conexão', `Não foi possível falar com o servidor.\n\nURL: ${api.BASE_URL}`);
            }
          },
      },
    ]);
  }

  const mesAtual = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header */}
      <View style={[s.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <View>
          <Text style={[s.headerTitle, { color: theme.text }]}>Resumo</Text>
          <Text style={[s.headerSub, { color: theme.textSecondary }]}>
            {mesAtual.charAt(0).toUpperCase() + mesAtual.slice(1)}
          </Text>
        </View>
      </View>

      <FlatList
        data={gastos}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={() => (
          <View>
            {error ? (
              <View style={[s.errorBox, { backgroundColor: theme.danger + '15', borderColor: theme.danger }]}>
                <Text style={[s.errorText, { color: theme.danger }]}>
                  📡 Sem conexão com o servidor.{'\n'}Verifique se o backend está rodando.
                </Text>
                <TouchableOpacity onPress={carregar} style={[s.retryBtn, { borderColor: theme.danger }]}>
                  <Text style={[s.retryText, { color: theme.danger }]}>Tentar novamente</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Cards de resumo */}
            {resumo && (
              <>
                <CardResumo
                  label="Total do Mês"
                  valor={resumo.total}
                  icon="📊"
                  color={theme.primary}
                />
                <View style={s.cardRow}>
                  <View style={{ flex: 1 }}>
                    <CardResumo
                      label="Débito / PIX"
                      valor={resumo.total_debito}
                      icon="💰"
                      color={theme.debito}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <CardResumo
                      label="Crédito"
                      valor={resumo.total_credito}
                      icon="💳"
                      color={theme.credito}
                    />
                  </View>
                </View>

                {/* Por Categoria */}
                {resumo.por_categoria?.length > 0 && (
                  <View style={[s.catBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <Text style={[s.sectionTitle, { color: theme.text }]}>Por categoria</Text>

                    {/* Gráfico de barras proporcional */}
                    <PieChart
                      dados={resumo.por_categoria}
                      total={parseFloat(resumo.total)}
                      theme={theme}
                    />

                    <View style={[s.divider, { backgroundColor: theme.border }]} />

                    {resumo.por_categoria.map((cat) => {
                      const pct = resumo.total > 0 ? (cat.total / resumo.total) * 100 : 0;
                      return (
                        <View key={cat.categoria} style={s.catRow}>
                          <Text style={s.catIcon}>{CATEGORIA_ICONS[cat.categoria] || '📦'}</Text>
                          <View style={s.catInfo}>
                            <View style={s.catTopRow}>
                              <Text style={[s.catNome, { color: theme.text }]}>{cat.categoria}</Text>
                              <Text style={[s.catValor, { color: theme.primary }]}>
                                R$ {parseFloat(cat.total).toFixed(2)}
                              </Text>
                            </View>
                            <View style={[s.barBg, { backgroundColor: theme.border }]}>
                              <View
                                style={[s.barFill, { width: `${pct}%`, backgroundColor: theme.primary }]}
                              />
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}
              </>
            )}

            <View style={s.sectionHeader}>
              <Text style={[s.sectionTitle2, { color: theme.text }]}>
                Todos os gastos ({gastos.length})
              </Text>
              {gastos.length > 0 && (
                <TouchableOpacity onPress={limparTudo} style={s.clearAllBtn}>
                  <Ionicons name="trash-bin-outline" size={14} color={theme.danger} />
                  <Text style={[s.clearAllText, { color: theme.danger }]}>Limpar Tudo</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        renderItem={({ item }) => <GastoItem item={item} onDelete={deletar} />}
        ListEmptyComponent={() =>
          !error ? (
            <View style={s.empty}>
              <Text style={s.emptyEmoji}>💸</Text>
              <Text style={[s.emptyText, { color: theme.textMuted }]}>
                Nenhum gasto registrado ainda.{'\n'}Vá ao chat e registre o primeiro!
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
    },
    headerTitle: { fontSize: 22, fontWeight: '800' },
    headerSub: { fontSize: 13, marginTop: 2 },
    listContent: { padding: 14, gap: 10, paddingBottom: 30 },
    card: {
      borderRadius: 16,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      alignItems: 'center',
    },
    cardIcon: { fontSize: 28, marginBottom: 6 },
    cardLabel: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
    cardValor: { fontSize: 26, fontWeight: '800' },
    cardRow: { flexDirection: 'row', gap: 10 },
    catBox: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 10, gap: 12 },
    sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 4,
      marginBottom: 8,
    },
    sectionTitle2: { fontSize: 16, fontWeight: '700' },
    clearAllBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingVertical: 4,
      paddingHorizontal: 8,
      borderRadius: 8,
      backgroundColor: theme.danger + '10',
    },
    clearAllText: { fontSize: 12, fontWeight: '700' },
    catRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    catIcon: { fontSize: 22, width: 30 },
    catInfo: { flex: 1 },
    catTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    catNome: { fontSize: 14, fontWeight: '600' },
    catValor: { fontSize: 14, fontWeight: '700' },
    barBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
    barFill: { height: 6, borderRadius: 3 },
    divider: { height: 1, marginVertical: 12 },
    gastoItem: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      gap: 10,
    },
    gastoIconContainer: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    gastoIcon: { fontSize: 22 },
    gastoInfo: { flex: 1 },
    gastoCategoria: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
    gastoMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    gastoBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
    gastoBadgeText: { fontSize: 11, fontWeight: '700' },
    gastoData: { fontSize: 12 },
    gastoDesc: { fontSize: 12, marginTop: 3 },
    gastoRight: { alignItems: 'flex-end', gap: 6 },
    gastoValor: { fontSize: 16, fontWeight: '800' },
    deleteBtn: { padding: 4 },
    empty: { alignItems: 'center', paddingTop: 40, gap: 12 },
    emptyEmoji: { fontSize: 48 },
    emptyText: { textAlign: 'center', fontSize: 15, lineHeight: 22 },
    errorBox: { borderRadius: 14, padding: 16, borderWidth: 1, marginBottom: 12, alignItems: 'center', gap: 10 },
    errorText: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
    retryBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
    retryText: { fontSize: 14, fontWeight: '600' },
  });
}
