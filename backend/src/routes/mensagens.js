const express = require('express');
const router = express.Router();
const { pool, useMock, mockDb } = require('../database');

// GET /mensagens - Listar histórico de mensagens
router.get('/', async (req, res) => {
  if (useMock) {
    return res.json({ success: true, data: mockDb.mensagens });
  }
  try {
    const { rows } = await pool.query(
      'SELECT * FROM mensagens ORDER BY data ASC LIMIT 100'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erro ao buscar mensagens' });
  }
});

// POST /mensagens - Salvar mensagem e processar
router.post('/', async (req, res) => {
  const { texto } = req.body;

  if (!texto) {
    return res.status(400).json({ success: false, error: 'Texto é obrigatório' });
  }

  const { gasto, resposta, precisaEsclarecimento } = processarMensagem(texto);

  if (useMock) {
    const novaMensagem = {
      id: mockDb.mensagens.length + 1,
      texto,
      resposta,
      data: new Date()
    };
    mockDb.mensagens.push(novaMensagem);

    let gastoSalvo = null;
    if (gasto && !precisaEsclarecimento) {
      gastoSalvo = {
        id: mockDb.gastos.length + 1,
        ...gasto
      };
      mockDb.gastos.push(gastoSalvo);
    }

    return res.status(201).json({
      success: true,
      data: novaMensagem,
      gasto: gastoSalvo,
      precisaEsclarecimento,
      gastoDetectado: gasto,
    });
  }

  try {
    // Salvar mensagem
    const { rows } = await pool.query(
      `INSERT INTO mensagens (texto, resposta) VALUES ($1, $2) RETURNING *`,
      [texto, resposta]
    );

    // Se conseguiu extrair gasto completo, salvar automaticamente
    let gastoSalvo = null;
    if (gasto && !precisaEsclarecimento) {
      const { rows: gastoRows } = await pool.query(
        `INSERT INTO gastos (valor, categoria, descricao, tipo, data)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [gasto.valor, gasto.categoria, gasto.descricao, gasto.tipo, gasto.data]
      );
      gastoSalvo = gastoRows[0];
    }

    res.status(201).json({
      success: true,
      data: rows[0],
      gasto: gastoSalvo,
      precisaEsclarecimento,
      gastoDetectado: gasto,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erro ao processar mensagem' });
  }
});

// DELETE /mensagens - Limpar histórico de mensagens
router.delete('/', async (req, res) => {
  if (useMock) {
    mockDb.mensagens = [];
    return res.json({ success: true, message: 'Histórico de mensagens limpo (Mock)' });
  }
  try {
    await pool.query('DELETE FROM mensagens');
    res.json({ success: true, message: 'Histórico de mensagens limpo com sucesso' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erro ao limpar histórico de mensagens' });
  }
});

function processarMensagem(texto) {
  const textoLower = texto.toLowerCase();

  // Extrair valor
  const valorMatch = textoLower.match(/r?\$?\s*(\d+(?:[.,]\d{1,2})?)/);
  const valor = valorMatch ? parseFloat(valorMatch[1].replace(',', '.')) : null;

  // Detectar tipo
  let tipo = null;
  if (/crédit|cartão|cartao|card/i.test(textoLower)) {
    tipo = 'credito';
  } else if (/débit|debito|pix|dinheiro|espécie|especie|à vista/i.test(textoLower)) {
    tipo = 'debito';
  }

  // Detectar categoria
  const categorias = {
    'Loja virtual': /\b(amazon|shoppe|shopee|shein|mercado livre|magazine|temu|tik tok shop|tiktok shop|steam)\b/i,
    'Tecnologia': /\b(celular|computador|tablet|fone|headphone|apple|samsung|notebook|canva|googlefotos|spotify)\b/i,
    'Alimentação': /mercado|supermercado|ifood|uber eats|rappi|restaurante|lanche|comida|almoço|jantar|café|padaria|pizza|hamburguer/i,
    'Transporte': /uber|99|táxi|taxi|ônibus|onibus|metrô|metro|combustível|gasolina|estacionamento|pedagio|pedágio/i,
    'Saúde': /farmácia|farmacia|médico|medico|hospital|dentista|exame|remédio|remedio|academia|plano de saúde/i,
    'Lazer': /cinema|teatro|show|balada|bar|viagem|hotel|netflix|jogo|game|shopping/i,
    'Educação': /faculdade|curso|livro|escola|mensalidade|material escolar|udemy|alura/i,
    'Moradia': /aluguel|condomínio|condominio|luz|água|agua|internet|gás|gas|conta|energia/i,
    'Vestuário': /roupa|sapato|tênis|tenis|camisa|calça|vestido|loja/i,
    'Esportes': /futebol|basquete|esporte|esportes|netshoes|centauro/i,
  };

  let categoria = 'Outros';
  for (const [cat, regex] of Object.entries(categorias)) {
    if (regex.test(textoLower)) {
      categoria = cat;
      break;
    }
  }

  // Extrair descrição (texto limpo)
  const descricao = texto.trim();

  // Verificar se precisa de esclarecimento
  const precisaEsclarecimento = !tipo;

  let resposta = '';
  if (!valor) {
    resposta = '❓ Não consegui identificar o valor. Pode informar o valor do gasto? Ex: "Gastei R$50 no mercado"';
  } else if (precisaEsclarecimento) {
    resposta = `💳 Identifiquei um gasto de *R$ ${valor.toFixed(2)}* em *${categoria}*.\n\nFoi no **crédito** ou **débito**?`;
  } else {
    const tipoEmoji = tipo === 'credito' ? '💳' : '💰';
    resposta = `✅ Gasto registrado!\n\n${tipoEmoji} *R$ ${valor.toFixed(2)}*\n📂 ${categoria}\n💱 ${tipo === 'credito' ? 'Crédito' : 'Débito'}`;
  }

  const gasto = valor
    ? { valor, categoria, descricao, tipo: tipo || 'debito', data: new Date() }
    : null;

  return { gasto, resposta, precisaEsclarecimento };
}

module.exports = router;
