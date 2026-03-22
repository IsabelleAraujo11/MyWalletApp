import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const COLORS = [
  '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD',
  '#1D4ED8', '#1E40AF', '#BFDBFE', '#DBEAFE',
];

/**
 * Gráfico de pizza simples feito com View + borderRadius.
 * Funciona sem biblioteca externa.
 */
export default function PieChart({ dados = [], total = 0, theme }) {
  if (!dados || dados.length === 0 || total <= 0) return null;

  // Calcular ângulos
  const slices = dados.slice(0, 8).map((item, i) => ({
    ...item,
    pct: (parseFloat(item.total) / total) * 100,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>Distribuição</Text>

      {/* Barra horizontal proporcional */}
      <View style={[styles.barContainer, { backgroundColor: theme.border }]}>
        {slices.map((slice, i) => (
          <View
            key={i}
            style={[
              styles.barSlice,
              {
                width: `${slice.pct}%`,
                backgroundColor: slice.color,
                borderTopLeftRadius: i === 0 ? 6 : 0,
                borderBottomLeftRadius: i === 0 ? 6 : 0,
                borderTopRightRadius: i === slices.length - 1 ? 6 : 0,
                borderBottomRightRadius: i === slices.length - 1 ? 6 : 0,
              },
            ]}
          />
        ))}
      </View>

      {/* Legenda */}
      <View style={styles.legend}>
        {slices.map((slice, i) => (
          <View key={i} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: slice.color }]} />
            <Text style={[styles.legendLabel, { color: theme.textSecondary }]} numberOfLines={1}>
              {slice.categoria}
            </Text>
            <Text style={[styles.legendPct, { color: theme.text }]}>
              {slice.pct.toFixed(0)}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 4 },
  title: { fontSize: 14, fontWeight: '700', marginBottom: 10 },
  barContainer: {
    height: 14,
    borderRadius: 7,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 14,
  },
  barSlice: { height: 14 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minWidth: '45%',
    flex: 1,
  },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendLabel: { fontSize: 12, flex: 1 },
  legendPct: { fontSize: 12, fontWeight: '700' },
});
