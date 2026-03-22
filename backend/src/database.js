const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'my_wallet',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

// Mock database storage for when PG is not available
const mockDb = {
  gastos: [
    { id: 1, valor: 50.00, categoria: 'Alimentação', descricao: 'Mercado', tipo: 'debito', data: new Date() },
    { id: 2, valor: 120.00, categoria: 'Transporte', descricao: 'Uber', tipo: 'credito', data: new Date() }
  ],
  mensagens: [
    { id: 1, texto: 'Olá, como posso ajudar?', resposta: 'Bem-vindo ao MyWallet!', data: new Date() }
  ]
};

let useMock = false;

async function initDB() {
  try {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS gastos (
          id SERIAL PRIMARY KEY,
          valor NUMERIC(10, 2) NOT NULL,
          categoria TEXT NOT NULL,
          descricao TEXT,
          tipo TEXT NOT NULL CHECK (tipo IN ('debito', 'credito')),
          data TIMESTAMP DEFAULT NOW()
        );
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS mensagens (
          id SERIAL PRIMARY KEY,
          texto TEXT NOT NULL,
          resposta TEXT,
          data TIMESTAMP DEFAULT NOW()
        );
      `);

      console.log('✅ Banco de dados PostgreSQL inicializado com sucesso!');
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('⚠️ Não foi possível conectar ao PostgreSQL:', err.message);
    console.log('🔄 Iniciando em modo de demonstração (Mock DB)');
    useMock = true;
  }
}

module.exports = { pool, initDB, useMock, mockDb };
