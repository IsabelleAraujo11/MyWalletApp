import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  
  const formatHora = (date) => {
    return new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const msgInicial = {
    id: '0',
    tipo: 'bot',
    texto:
      'Olá! 👋 Sou o **My Wallet**, seu assistente financeiro.\n\nMe diga o que você gastou!\n\nExemplo:\n• "Gastei 50 reais no mercado no crédito"\n• "Paguei 30 de uber no débito"\n• "100 reais farmácia crédito"',
    hora: formatHora(new Date()),
  };

  const [mensagens, setMensagens] = useState([msgInicial]);

  const theme = isDark ? darkTheme : lightTheme;

  const toggleTheme = () => setIsDark(!isDark);

  const limparHistoricoLocal = () => {
    setMensagens([msgInicial]);
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      isDark, 
      toggleTheme, 
      mensagens, 
      setMensagens, 
      limparHistoricoLocal 
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

const lightTheme = {
  primary: '#2563EB',
  primaryDark: '#1E40AF',
  primaryLight: '#3B82F6',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  border: '#E2E8F0',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  chatUser: '#2563EB',
  chatUserText: '#FFFFFF',
  chatBot: '#FFFFFF',
  chatBotText: '#1E293B',
  tabBar: '#FFFFFF',
  tabBarBorder: '#F1F5F9',
  inputBg: '#F8FAFC',
  debito: '#10B981',
  credito: '#6366F1',
};

const darkTheme = {
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  primaryLight: '#60A5FA',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  background: '#0F172A',
  surface: '#1E293B',
  surfaceAlt: '#334155',
  border: '#334155',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  chatUser: '#3B82F6',
  chatUserText: '#FFFFFF',
  chatBot: '#1E293B',
  chatBotText: '#F1F5F9',
  tabBar: '#1E293B',
  tabBarBorder: '#334155',
  inputBg: '#0F172A',
  debito: '#10B981',
  credito: '#818CF8',
};
