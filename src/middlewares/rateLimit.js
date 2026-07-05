/**
 * Limitadores de requisição (proteção contra brute force).
 * Usados nas rotas sensíveis de autenticação.
 */

const rateLimit = require('express-rate-limit');

// resposta padrão quando o limite é atingido
const handler = (req, res) => {
  res.status(429).json({
    error: 'Muitas tentativas. Tente novamente mais tarde.'
  });
};

// login: até 10 tentativas a cada 15 minutos por IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler
});

// recuperação de senha: até 5 solicitações por hora por IP
const esqueciSenhaLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler
});

// envio/reenvio de códigos de verificação: até 8 por hora por IP
const codigoLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  handler
});

module.exports = {
  loginLimiter,
  esqueciSenhaLimiter,
  codigoLimiter
};
