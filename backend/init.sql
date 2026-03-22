-- Script de inicialização do banco My Wallet
-- Execute este script no PostgreSQL antes de rodar o backend

-- Criar banco (execute separadamente se necessário)
-- CREATE DATABASE my_wallet;

-- Conectar ao banco my_wallet e executar:

CREATE TABLE IF NOT EXISTS gastos (
  id SERIAL PRIMARY KEY,
  valor NUMERIC(10, 2) NOT NULL,
  categoria TEXT NOT NULL,
  descricao TEXT DEFAULT '',
  tipo TEXT NOT NULL CHECK (tipo IN ('debito', 'credito')),
  data TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mensagens (
  id SERIAL PRIMARY KEY,
  texto TEXT NOT NULL,
  resposta TEXT,
  data TIMESTAMP DEFAULT NOW()
);

-- Dados de exemplo (opcional)
-- INSERT INTO gastos (valor, categoria, descricao, tipo) VALUES
--   (50.00, 'Alimentação', 'Mercado', 'debito'),
--   (120.00, 'Transporte', 'Uber', 'credito'),
--   (35.90, 'Lazer', 'Netflix', 'credito');

SELECT 'Banco inicializado com sucesso! 💰' AS status;
