import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * Hook para gerenciar o estado global dos gastos.
 * Compartilhe entre telas usando Context ou passe via props.
 */
export function useGastos() {
  const [gastos, setGastos] = useState([]);
  const [resumo, setResumo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [gastosRes, resumoRes] = await Promise.all([
        api.getGastos(),
        api.getResumo(),
      ]);
      if (gastosRes.success) setGastos(gastosRes.data);
      if (resumoRes.success) setResumo(resumoRes.data);
    } catch (e) {
      setError('Sem conexão com o servidor. Verifique o backend e o IP em api.js.');
    } finally {
      setLoading(false);
    }
  }, []);

  const deletar = useCallback(async (id) => {
    const res = await api.deletarGasto(id);
    if (res.success) {
      setGastos((prev) => prev.filter((g) => g.id !== id));
      await carregar(); // refresh resumo
    }
    return res;
  }, [carregar]);

  const adicionar = useCallback(async (gasto) => {
    const res = await api.criarGasto(gasto);
    if (res.success) await carregar();
    return res;
  }, [carregar]);

  useEffect(() => {
    carregar();
  }, []);

  return { gastos, resumo, loading, error, carregar, deletar, adicionar };
}
