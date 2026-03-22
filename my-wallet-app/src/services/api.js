import { Platform } from 'react-native';

// ⚠️ IMPORTANTE: Altere para o IP do seu computador na rede local se for usar celular físico/emulador
// Para web, localhost funciona normalmente.
const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost:3000' 
  : 'http://192.168.0.56:3000'; // Substitua pelo seu IP se necessário

const api = {
  BASE_URL,
  // ─── GASTOS ───────────────────────────────────────────────

  async getGastos() {
    const res = await fetch(`${BASE_URL}/gastos`);
    return res.json();
  },

  async criarGasto(gasto) {
    const res = await fetch(`${BASE_URL}/gastos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gasto),
    });
    return res.json();
  },

  async deletarGasto(id) {
    const res = await fetch(`${BASE_URL}/gastos/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  async limparTodosGastos() {
    const res = await fetch(`${BASE_URL}/gastos`, {
      method: 'DELETE',
    });
    return res.json();
  },

  async getResumo() {
    const res = await fetch(`${BASE_URL}/gastos/resumo`);
    return res.json();
  },

  // ─── MENSAGENS ────────────────────────────────────────────

  async getMensagens() {
    const res = await fetch(`${BASE_URL}/mensagens`);
    return res.json();
  },

  async enviarMensagem(texto) {
    const res = await fetch(`${BASE_URL}/mensagens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto }),
    });
    return res.json();
  },

  async limparMensagens() {
    const res = await fetch(`${BASE_URL}/mensagens`, {
      method: 'DELETE',
    });
    return res.json();
  },
};

export default api;
