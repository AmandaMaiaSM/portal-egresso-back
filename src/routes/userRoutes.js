/**Rotas do usuário**/

const express = require('express');

const router = express.Router();

const UserController =
  require('../controllers/userController');

const authMiddleware =
  require('../middlewares/authMiddleware');

const adminMiddleware =
  require('../middlewares/adminMiddleware');

const cadastroMiddleware =
  require('../middlewares/cadastroMiddleware');

// cadastrar usuário
// - PÚBLICO: auto-cadastro do aluno (com senha)
// - ADMIN: criação de empresa e de aluno sem senha (ver cadastroMiddleware)
router.post(
  '/users',
  cadastroMiddleware,
  UserController.create
);

// busca de talentos por habilidade (empresa/admin) — antes de "/users/:id"
router.get(
  '/users/talentos',
  authMiddleware,
  UserController.getTalentos
);

// estatísticas públicas das parcerias (home) — antes de "/users/:id"
router.get(
  '/users/parceiras/estatisticas',
  UserController.getEstatisticasParceiras
);

// empresas parceiras ativas — PÚBLICO, sem auth — vem antes de "/users/:id"
router.get(
  '/users/parceiras',
  UserController.getParceiras
);

// dados do usuário logado — vem antes de "/users/:id"
router.get(
  '/users/me',
  authMiddleware,
  UserController.getMe
);

// listar usuários (admin vê todos; empresa vê só alunos)
router.get(
  '/users',
  authMiddleware,
  UserController.getAll
);

// buscar usuário por ID (admin ou o próprio)
router.get(
  '/users/:id',
  authMiddleware,
  UserController.getById
);

// definir senha no primeiro acesso (o próprio usuário autenticado)
// — vem antes de "/users/:id" para não ser capturada pela rota genérica
router.put(
  '/users/me/senha',
  authMiddleware,
  UserController.definirPrimeiroAcesso
);

// atualizar perfil (o próprio usuário ou admin)
router.put(
  '/users/:id',
  authMiddleware,
  UserController.update
);

// resetar senha de empresa (admin)
router.post(
  '/users/:id/reset-senha',
  authMiddleware,
  adminMiddleware,
  UserController.resetarSenha
);

// enviar credenciais da empresa por e-mail (admin)
router.post(
  '/users/:id/enviar-credenciais',
  authMiddleware,
  adminMiddleware,
  UserController.enviarCredenciais
);

// excluir usuário (admin)
router.delete(
  '/users/:id',
  authMiddleware,
  adminMiddleware,
  UserController.remove
);

module.exports = router;
