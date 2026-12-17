/**Configuração principal do Express**/

const express = require('express');
const cors = require('cors');

const app = express();

// Em produção a API fica atrás do proxy da hospedagem (ex.: Hostinger), e o IP
// real do usuário chega no cabeçalho X-Forwarded-For. Sem confiar no proxy,
// todos os acessos parecem vir do mesmo IP e os limites de tentativas (login,
// códigos) passam a valer para o site inteiro. TRUST_PROXY = quantos proxies
// ficam na frente da API (na Hostinger, 1). Sem a variável, nada muda.
const trustProxy = (process.env.TRUST_PROXY || '').trim();
if (/^[1-9]\d*$/.test(trustProxy)) {
  app.set('trust proxy', Number(trustProxy));
} else if (trustProxy === 'true') {
  app.set('trust proxy', 1);
}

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
