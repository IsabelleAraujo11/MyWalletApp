const express = require('express');
const router = express.Router();
const { pool, useMock, mockDb } = require('../database');

// GET /gastos - Listar todos os gastos
router.get('/', async (req, res) => {
  if (useMock) {
    return res.json({ success: true, data: mockDb.gastos });
  }
  try {
    const { rows } = await pool.query(
      'SELECT * FROM gastos ORDER BY data DESC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erro ao buscar gastos' });
  }
});

// GET /gastos/resumo - Resumo financeiro do mês
router.get('/resumo', async (req, res) => {
  if (useMock) {
    const total_debito = mockDb.gastos.filter(g => g.tipo === 'debito').reduce((acc, g) => acc + g.valor, 0);
    const total_credito = mockDb.gastos.filter(g => g.tipo === 'credito').reduce((acc, g) => acc + g.valor, 0);
    const total = total_debito + total_credito;
    
    const por_categoria = mockDb.gastos.reduce((acc, g) => {
      const cat = acc.find(c => c.categoria === g.categoria);
      if (cat) {
        cat.total += g.valor;
        cat.quantidade += 1;
      } else {
        acc.push({ categoria: g.categoria, total: g.valor, quantidade: 1 });
      }
      return acc;
    }, []);

    return res.json({
      success: true,
      data: {
        total,
        total_debito,
        total_credito,
        quantidade: mockDb.gastos.length,
        por_categoria
      },
    });
  }
  try {
    const mesAtual = new Date();
    const inicioMes = new Date(mesAtual.getFullYear(), mesAtual.getMonth(), 1);
    const fimMes = new Date(mesAtual.getFullYear(), mesAtual.getMonth() + 1, 0, 23, 59, 59);

    const { rows } = await pool.query(
      `SELECT 
        COALESCE(SUM(valor), 0) AS total,
        COALESCE(SUM(CASE WHEN tipo = 'debito' THEN valor ELSE 0 END), 0) AS total_debito,
        COALESCE(SUM(CASE WHEN tipo = 'credito' THEN valor ELSE 0 END), 0) AS total_credito,
        COUNT(*) AS quantidade
       FROM gastos 
       WHERE data BETWEEN $1 AND $2`,
      [inicioMes, fimMes]
    );

    const { rows: porCategoria } = await pool.query(
      `SELECT categoria, SUM(valor) AS total, COUNT(*) AS quantidade
       FROM gastos 
       WHERE data BETWEEN $1 AND $2
       GROUP BY categoria
       ORDER BY total DESC`,
      [inicioMes, fimMes]
    );

    res.json({
      success: true,
      data: {
        ...rows[0],
        por_categoria: porCategoria,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erro ao buscar resumo' });
  }
});

// POST /gastos - Criar gasto
router.post('/', async (req, res) => {
  const { valor, categoria, descricao, tipo, data } = req.body;

  if (!valor || !categoria || !tipo) {
    return res.status(400).json({
      success: false,
      error: 'Campos obrigatórios: valor, categoria, tipo',
    });
  }

  if (useMock) {
    const novoGasto = {
      id: mockDb.gastos.length + 1,
      valor: parseFloat(valor),
      categoria,
      descricao: descricao || '',
      tipo,
      data: data || new Date()
    };
    mockDb.gastos.push(novoGasto);
    return res.status(201).json({ success: true, data: novoGasto });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO gastos (valor, categoria, descricao, tipo, data)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [valor, categoria, descricao || '', tipo, data || new Date()]
    );

    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erro ao criar gasto' });
  }
});

// DELETE /gastos/:id - Deletar gasto
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (useMock) {
    const index = mockDb.gastos.findIndex(g => g.id === parseInt(id));
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Gasto não encontrado' });
    }
    const deletado = mockDb.gastos.splice(index, 1)[0];
    return res.json({ success: true, data: deletado });
  }

  try {
    const { rows } = await pool.query(
      'DELETE FROM gastos WHERE id = $1 RETURNING *',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Gasto não encontrado' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erro ao deletar gasto' });
  }
});

// DELETE /gastos - Limpar todos os gastos
router.delete('/', async (req, res) => {
  if (useMock) {
    mockDb.gastos = [];
    return res.json({ success: true, message: 'Todos os gastos foram removidos (Mock)' });
  }
  try {
    await pool.query('DELETE FROM gastos');
    res.json({ success: true, message: 'Todos os gastos foram removidos com sucesso' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erro ao limpar todos os gastos' });
  }
});

module.exports = router;
