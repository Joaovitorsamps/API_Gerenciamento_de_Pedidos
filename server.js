const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const ordersRouter = require('./routes/orders');
const errorHandler = require('./middleware/errorHandler');

// Configuração do servidor
const app = express();
const PORT = process.env.PORT || 3000;


app.use(helmet());   
app.use(cors()); 
app.use(morgan('combined')); 

// Middleware para parsing JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Conectar ao MongoDB
async function connectDB() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/api-pedidos';
    await mongoose.connect(mongoUri);
    console.log('✅ Conectado ao MongoDB com sucesso');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error.message);
    process.exit(1);
  }
}

// Rota de saúde da API
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    message: 'API de Pedidos está funcionando'
  });
});

// Rotas da aplicação
app.use('/order', ordersRouter);

// Rota 404 para endpoints não encontrados
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint não encontrado',
    message: `A rota ${req.method} ${req.originalUrl} não existe`,
    availableEndpoints: [
      'POST /order - Criar novo pedido',
      'GET /order/:numeroPedido - Obter pedido específico',
      'GET /order/list - Listar todos os pedidos',
      'GET /health - Verificar status da API'
    ]
  });
});

app.use(errorHandler);

async function startServer() {
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📝 Documentação da API disponível em: http://localhost:${PORT}/health`);
    console.log(`📡 Endpoints disponíveis:`);
    console.log(`   POST   http://localhost:${PORT}/order`);
    console.log(`   GET    http://localhost:${PORT}/order/:numeroPedido`);
    console.log(`   GET    http://localhost:${PORT}/order/list`);
  });
}

// Tratamento de erros não capturados
process.on('unhandledRejection', (err) => {
  console.error('Erro não tratado:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Exceção não capturada:', err);
  process.exit(1);
});

startServer();

module.exports = app;