import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';

export default function ConfigScreen() {
  const { theme, isDark, toggleTheme, limparHistoricoLocal } = useTheme();
  const [testando, setTestando] = useState(false);

  const s = makeStyles(theme);

  async function testarConexao() {
    setTestando(true);
    try {
      const res = await fetch(`${api.BASE_URL}/health`);
      const data = await res.json();
      Alert.alert('✅ Conexão OK', data.message || 'Backend respondendo!');
    } catch {
      Alert.alert(
        '❌ Sem conexão',
        `Não foi possível conectar ao backend.\n\nURL: ${api.BASE_URL}\n\n• Verifique se o servidor está rodando\n• Confirme o IP no arquivo api.js\n• Certifique que está na mesma rede Wi-Fi`
      );
    } finally {
      setTestando(false);
    }
  }

  async function limparHistorico() {
    Alert.alert(
      'Limpar histórico local',
      'Isso irá remover as mensagens apenas da tela atual. O banco de dados não será alterado. Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar Tela',
          style: 'destructive',
          onPress: () => {
            limparHistoricoLocal();
            Alert.alert('✅ Sucesso', 'Histórico da tela removido.');
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[s.header, { borderBottomColor: theme.border }]}>
        <Text style={[s.headerTitle, { color: theme.text }]}>Configurações</Text>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {/* Aparência */}
        <Text style={[s.section, { color: theme.textMuted }]}>APARÊNCIA</Text>
        <View style={[s.group, { borderColor: theme.border }]}>
          <SettingRow
            icon="moon-outline"
            label="Modo escuro"
            sublabel={isDark ? 'Ativado' : 'Desativado'}
            theme={theme}
            styles={s}
            right={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#CBD5E1', true: theme.primaryDark }}
                thumbColor={isDark ? theme.primaryLight : '#FFF'}
              />
            }
          />
        </View>

        {/* Conexão */}
        <Text style={[s.section, { color: theme.textMuted }]}>BACKEND / CONEXÃO</Text>
        <View style={[s.group, { borderColor: theme.border }]}>
          <SettingRow
            icon="wifi-outline"
            label="Testar conexão"
            sublabel={testando ? 'Verificando...' : 'Verificar se o backend está acessível'}
            theme={theme}
            styles={s}
            onPress={testarConexao}
          />
          <SettingRow
            icon="code-slash-outline"
            label="Editar IP do servidor"
            sublabel="Arquivo: mobile/src/services/api.js"
            theme={theme}
            styles={s}
            onPress={() =>
              Alert.alert(
                'Como alterar o IP',
                'Abra o arquivo:\nmobile/src/services/api.js\n\nAltere a variável BASE_URL para o IP do seu computador na rede local.\n\nEx: http://192.168.1.100:3000'
              )
            }
          />
        </View>

        {/* Dados */}
        <Text style={[s.section, { color: theme.textMuted }]}>DADOS</Text>
        <View style={[s.group, { borderColor: theme.border }]}>
          <SettingRow
            icon="chatbubble-outline"
            label="Limpar histórico da tela"
            sublabel="Remove as mensagens apenas desta visualização"
            theme={theme}
            styles={s}
            onPress={limparHistorico}
          />
        </View>

        {/* Info */}
        <Text style={[s.section, { color: theme.textMuted }]}>SOBRE</Text>
        <View style={[s.group, { borderColor: theme.border }]}>
          <SettingRow
            icon="information-circle-outline"
            label="My Wallet"
            sublabel="Versão 1.0.0 — Controle financeiro com chatbot"
            theme={theme}
            styles={s}
          />
          <SettingRow
            icon="logo-github"
            label="Tecnologias"
            sublabel="React Native · Expo · Node.js · PostgreSQL"
            theme={theme}
            styles={s}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({ icon, label, sublabel, right, onPress, theme, styles, danger }) {
  const Row = onPress ? TouchableOpacity : View;
  return (
    <Row
      style={[styles.row, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.rowIcon, { backgroundColor: danger ? theme.danger + '20' : theme.primary + '20' }]}>
        <Ionicons name={icon} size={18} color={danger ? theme.danger : theme.primary} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: danger ? theme.danger : theme.text }]}>{label}</Text>
        {sublabel ? <Text style={[styles.rowSub, { color: theme.textMuted }]}>{sublabel}</Text> : null}
      </View>
      {right}
      {onPress && !right && (
        <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
      )}
    </Row>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: {
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
    },
    headerTitle: { fontSize: 24, fontWeight: '800' },
    content: { padding: 20 },
    section: { fontSize: 12, fontWeight: '700', marginBottom: 8, letterSpacing: 1 },
    group: {
      borderRadius: 16,
      borderWidth: 1,
      overflow: 'hidden',
      marginBottom: 24,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
    },
    rowIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    rowText: { flex: 1 },
    rowLabel: { fontSize: 15, fontWeight: '600' },
    rowSub: { fontSize: 12, marginTop: 2 },
  });
}
