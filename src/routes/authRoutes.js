/**Rotas de autenticação**/

const express = require('express');

const router = express.Router();

const AuthController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

const {
  loginLimiter,
  esqueciSenhaLimiter,
  codigoLimiter
} = require('../middlewares/rateLimit');

// login
router.post(
  '/login',
  loginLimiter,
  AuthController.login
);

// ─── CADASTRO: confirmar e-mail por código (PÚBLICO) ───────────────────────
router.post(
  '/auth/verificar-cadastro',
  AuthController.verificarCadastro
);

// reenvio de código público (cadastro / reset) (PÚBLICO)
router.post(
  '/auth/reenviar-codigo',
  codigoLimiter,
  AuthController.reenviarCodigo
);

// ─── ESQUECI A SENHA (PÚBLICO) ─────────────────────────────────────────────
router.post(
  '/auth/esqueci-senha',
  esqueciSenhaLimiter,
  AuthController.esqueciSenha
);

// redefinição de senha a partir do código (PÚBLICO)
router.post(
  '/auth/redefinir-senha',
  esqueciSenhaLimiter,
  AuthController.redefinirSenha
);

// ─── TROCA DE E-MAIL (AUTENTICADO) ─────────────────────────────────────────
router.post(
  '/auth/solicitar-troca-email',
  authMiddleware,
  codigoLimiter,
  AuthController.solicitarTrocaEmail
);

router.post(
  '/auth/confirmar-troca-email',
  authMiddleware,
  AuthController.confirmarTrocaEmail
);

// ─── TROCA DE SENHA LOGADO (AUTENTICADO) ───────────────────────────────────
router.post(
  '/auth/solicitar-troca-senha',
  authMiddleware,
  codigoLimiter,
  AuthController.solicitarTrocaSenha
);

router.post(
  '/auth/confirmar-troca-senha',
  authMiddleware,
  AuthController.confirmarTrocaSenha
);

module.exports = router;
