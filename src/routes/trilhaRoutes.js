/**Rotas das trilhas de cursos**/

const express = require('express');
const router = express.Router();

const authMiddleware   = require('../middlewares/authMiddleware');
const adminMiddleware  = require('../middlewares/adminMiddleware');
const TrilhaController = require('../controllers/trilhaController');

// progresso do aluno logado — antes de "/:id" para não ser capturado como param
router.get(
  '/trilhas/meu-progresso',
  authMiddleware,
  TrilhaController.getMeuProgresso
);

// todas as trilhas para o admin (ativas + inativas) — também antes de /:id
router.get(
  '/trilhas/admin',
  authMiddleware,
  adminMiddleware,
  TrilhaController.getTodas
);

// listar trilhas ativas (PÚBLICO)
router.get(
  '/trilhas',
  TrilhaController.getAtivas
);

// detalhe da trilha com módulos → conteúdos (PÚBLICO)
router.get(
  '/trilhas/:id',
  TrilhaController.getById
);

// criar (admin)
router.post(
  '/trilhas',
  authMiddleware,
  adminMiddleware,
  TrilhaController.create
);

// atualizar (admin)
router.put(
  '/trilhas/:id',
  authMiddleware,
  adminMiddleware,
  TrilhaController.update
);

// excluir (admin)
router.delete(
  '/trilhas/:id',
  authMiddleware,
  adminMiddleware,
  TrilhaController.remove
);

// inscrever-se / garantir progresso do aluno em uma trilha (aluno)
router.put(
  '/trilhas/:id/progresso',
  authMiddleware,
  TrilhaController.updateProgresso
);

// marcar/desmarcar conteúdo como assistido (aluno)
router.put(
  '/trilhas/conteudos/:conteudoId/progresso',
  authMiddleware,
  TrilhaController.marcarConteudo
);

module.exports = router;
