/**Configuração principal do Express**/

const express = require('express');
const cors = require('cors');

const app = express();

// liberar o frontend a consumir a API (CORS)
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// limite maior no body para aceitar imagens em base64
app.use(express.json({ limit: '5mb' }));

// rotas
app.use('/api', require('./routes/authRoutes'));
app.use('/api', require('./routes/userRoutes'));
app.use('/api', require('./routes/vagaRoutes'));
app.use('/api', require('./routes/candidaturaRoutes'));
app.use('/api', require('./routes/noticiaRoutes'));
app.use('/api', require('./routes/empregoRoutes'));
app.use('/api', require('./routes/depoimentoRoutes'));
app.use('/api', require('./routes/slideRoutes'));
app.use('/api', require('./routes/unidadeRoutes'));
app.use('/api', require('./routes/diretorRoutes'));
app.use('/api', require('./routes/trilhaRoutes'));
app.use('/api', require('./routes/cursoRoutes'));
app.use('/api', require('./routes/habilidadeRoutes'));
app.use('/api', require('./routes/adminRoutes'));
app.use('/api', require('./routes/preRegistroAlunoRoutes'));
app.use('/api', require('./routes/notificacaoRoutes'));
app.use('/api', require('./routes/dashboardRoutes'));

module.exports = app;
