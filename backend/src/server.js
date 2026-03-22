const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initDB } = require('./database');
const gastosRouter = require('./routes/gastos');
const mensagensRouter = require('./routes/mensagens');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
const corsOptions = {
  origin: '*', // Permite qualquer origem
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));
app.use(express.json());

// Rotas
app.use('/gastos', gastosRouter);
app.use('/mensagens', mensagensRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'My Wallet API rodando! 💰' });
});

// Iniciar servidor
async function start() {
  await initDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n💰 My Wallet API rodando na porta ${PORT}`);
    console.log(`📡 http://localhost:${PORT}`);
    console.log(`🔗 http://0.0.0.0:${PORT} (acesso pela rede local)\n`);
  });
}

start();
