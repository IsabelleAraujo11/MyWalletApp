import React, { useState, useRef, useEffect, memo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Switch,
  Animated,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';  

// ─── Quick Suggestions Constants ───────────────────────────
const SUGESTOES = [
  '🛒 Mercado',
  '🚗 Uber',
  '🍕 iFood',
  '💊 Farmácia',
];
// ─── Sub Components (External) ──────────────────────────

const SugestaoChips = memo(({ onSelect, theme, s }) => {
  return (
    <View style={s.chipsContainer}>
      <Text style={[s.chipsTitle, { color: theme.textMuted }]}>Sugestões rápidas:</Text>
      <View style={s.chips}>
        {SUGESTOES.map((sug) => (
          <TouchableOpacity
            key={sug}
            style={[s.chip, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
            onPress={() => onSelect(sug)}
          >
            <Text style={[s.chipText, { color: theme.textSecondary }]}>{sug}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
});

const MessageBubble = memo(({ msg, theme, s }) => {
  const isUser = msg.tipo === 'user';
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(isUser ? 20 : -20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        s.bubbleWrapper,
        isUser ? s.bubbleWrapperUser : s.bubbleWrapperBot,
        { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
      ]}
    >
      {!isUser && (
        <View style={[s.avatar]}>
          {/* <Text style={s.avatarText}>💰</Text> */}
          <Image source={require('../../assets/images/logo.png')} style={{ width: '180%', height: '180%' }} />
        </View>
      )}
      
      <View
        style={[
          s.bubble,
          isUser
            ? [s.bubbleUser, { backgroundColor: theme.chatUser }]
            : [s.bubbleBot, { backgroundColor: theme.chatBot, borderColor: theme.border }],
        ]}
      >
        <Text
          style={[
            s.bubbleText,
            { color: isUser ? theme.chatUserText : theme.chatBotText },
          ]}
        >
          {msg.texto}
        </Text>
        <Text
          style={[
            s.bubbleTime,
            { color: isUser ? 'rgba(255,255,255,0.6)' : theme.textMuted },
          ]}
        > 
          {msg.hora}
        </Text>
      </View> 
    </Animated.View>
  );
});

const TipoSelector = memo(({ onSelect, theme, s }) => {
  return (
    <View style={[s.tipoContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[s.tipoLabel, { color: theme.textSecondary }]}>
        Qual foi a forma de pagamento?
      </Text>
      <View style={s.tipoButtons}>
        <TouchableOpacity
          style={[s.tipoBtn, { backgroundColor: theme.debito + '20', borderColor: theme.debito }]}
          onPress={() => onSelect('debito')}
        >
          <Ionicons name="cash-outline" size={20} color={theme.debito} />
          <Text style={[s.tipoBtnText, { color: theme.debito }]}>Débito / PIX</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tipoBtn, { backgroundColor: theme.credito + '20', borderColor: theme.credito }]}
          onPress={() => onSelect('credito')}
        >
          <Ionicons name="card-outline" size={20} color={theme.credito} />
          <Text style={[s.tipoBtnText, { color: theme.credito }]}>Crédito</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

// ─── Main Screen ─────────────────────────────────────────────
export default function ChatScreen() {
  const { theme, isDark, toggleTheme, mensagens, setMensagens } = useTheme();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingGasto, setPendingGasto] = useState(null);
  const [showTipoSelector, setShowTipoSelector] = useState(false);
  const flatListRef = useRef(null);

  const s = makeStyles(theme);

  // ─── Logic ────────────────────────────────────────────────

  function formatHora(date) {
    return new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function addMensagem(texto, tipo = 'bot') {
    const nova = {
      id: Date.now().toString() + Math.random(),
      tipo,
      texto,
      hora: formatHora(new Date()),
    };
    setMensagens((prev) => [...prev, nova]);
    return nova;
  }

  async function enviar() {
    const texto = input.trim();
    if (!texto || loading) return;

    setInput('');
    addMensagem(texto, 'user');
    setLoading(true);

    try {
      const result = await api.enviarMensagem(texto);

      if (result.success) {
        addMensagem(result.data.resposta, 'bot');

        if (result.precisaEsclarecimento && result.gastoDetectado) {
          setPendingGasto(result.gastoDetectado);
          setShowTipoSelector(true);
        } else if (result.gasto) {
          setShowTipoSelector(false);
          setPendingGasto(null);
        }
      } else {
        addMensagem('❌ Erro ao processar. Tente novamente.', 'bot');
      }
    } catch (err) {
      addMensagem(
        '📡 Sem conexão com o servidor.\n\nVerifique se o backend está rodando e se o IP em `api.js` está correto.',
        'bot'
      );
    } finally {
      setLoading(false);
    }
  }

  async function selecionarTipo(tipo) {
    if (!pendingGasto) return;
    setShowTipoSelector(false);

    const gastoCompleto = { ...pendingGasto, tipo };
    setPendingGasto(null);

    try {
      await api.criarGasto(gastoCompleto);
      const tipoEmoji = tipo === 'credito' ? '💳' : '💰';
      const tipoLabel = tipo === 'credito' ? 'Crédito' : 'Débito / PIX';
      addMensagem(
        `✅ Perfeito! Gasto registrado!\n\n${tipoEmoji} R$ ${parseFloat(gastoCompleto.valor).toFixed(2)}\n📂 ${gastoCompleto.categoria}\n💱 ${tipoLabel}`,
        'bot'
      );
    } catch {
      addMensagem('❌ Erro ao salvar gasto.', 'bot');
    }
  }

  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [mensagens]);

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header */}
      <View style={[s.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <View style={s.headerLeft}>
          <View style={[s.headerAvatar]}>
            <Image source={require('../../assets/images/logo.png')} style={{ width: '180%', height: '180%' }}/>
          </View>
          <View>
            <Text style={[s.headerTitle, { color: theme.text }]}>My Wallet</Text>
            <Text style={[s.headerSub, { color: theme.success }]}>● online</Text>
          </View>
        </View>
        {/* 
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ false: '#CBD5E1', true: theme.primaryDark }}
          thumbColor={isDark ? theme.primaryLight : '#FFFFFF'}
        /> */}
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={mensagens}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.messageList}
        renderItem={({ item }) => <MessageBubble msg={item} theme={theme} s={s} />}
        showsVerticalScrollIndicator={false}
      />

      {/* Sugestões rápidas (quando chat está vazio ou só tem a mensagem inicial) */}
      {mensagens.length <= 1 && !showTipoSelector && (
        <SugestaoChips onSelect={(txt) => setInput(txt)} theme={theme} s={s} />
      )}

      {/* Tipo Selector */}
      {showTipoSelector && (
        <TipoSelector onSelect={selecionarTipo} theme={theme} s={s} />
      )}

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={[s.inputArea, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          <TextInput
            style={[s.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
            value={input}
            onChangeText={setInput}
            placeholder='Ex: "Gastei R$50 no mercado no crédito"'
            placeholderTextColor={theme.textMuted}
            onSubmitEditing={enviar}
            returnKeyType="send"
            multiline
          />
          <TouchableOpacity
            style={[s.sendBtn, { backgroundColor: loading ? theme.textMuted : theme.primary }]}
            onPress={enviar}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
      paddingVertical: 12,
      borderBottomWidth: 1,
      elevation: 2,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    headerAvatar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerAvatarText: { fontSize: 20 },
    headerTitle: { fontSize: 17, fontWeight: '700' },
    headerSub: { fontSize: 12, fontWeight: '500', marginTop: 1 },
    messageList: { paddingHorizontal: 12, paddingVertical: 16, gap: 8 },
    bubbleWrapper: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginVertical: 2 },
    bubbleWrapperUser: { justifyContent: 'flex-end' },
    bubbleWrapperBot: { justifyContent: 'flex-start' },
    avatar: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    avatarText: { fontSize: 14 },
    bubble: { maxWidth: '78%', borderRadius: 18, padding: 12, paddingBottom: 8 },
    bubbleUser: { borderBottomRightRadius: 4 },
    bubbleBot: { borderBottomLeftRadius: 4, borderWidth: 1 },
    bubbleText: { fontSize: 15, lineHeight: 22 },
    bubbleTime: { fontSize: 11, marginTop: 4, textAlign: 'right' },
    chipsContainer: { paddingHorizontal: 12, paddingVertical: 8 },
    chipsTitle: { fontSize: 11, fontWeight: '600', marginBottom: 6, letterSpacing: 0.5 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
    },
    chipText: { fontSize: 12, fontWeight: '500' },
    tipoContainer: {
      marginHorizontal: 12,
      marginBottom: 8,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
    },
    tipoLabel: { fontSize: 13, fontWeight: '600', marginBottom: 10, textAlign: 'center' },
    tipoButtons: { flexDirection: 'row', gap: 10 },
    tipoBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1.5,
    },
    tipoBtnText: { fontSize: 14, fontWeight: '700' },
    inputArea: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      padding: 10,
      gap: 8,
      borderTopWidth: 1,
    },
    input: {
      flex: 1,
      borderRadius: 22,
      paddingHorizontal: 16,
      paddingVertical: 10,
      fontSize: 15,
      maxHeight: 100,
      borderWidth: 1,
    },
    sendBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
