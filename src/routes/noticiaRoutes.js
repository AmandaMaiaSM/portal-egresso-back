/**Rotas de notícias**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');
const adminMiddleware =
  require('../middlewares/adminMiddleware');
const NoticiaController =
  require('../controllers/noticiaController');

// listar todas (admin) — vem antes de "/noticias/:id"
router.get(
  '/noticias/admin',
  authMiddleware,
  adminMiddleware,
  NoticiaController.getTodas
);

// listar publicadas (PÚBLICO)
router.get(
  '/noticias',
  NoticiaController.getPublicadas
);

// detalhe de uma notícia publicada (PÚBLICO)
router.get(
  '/noticias/:id',
  NoticiaController.getById
);

// criar notícia (admin)
router.post(
  '/noticias',
  authMiddleware,
  adminMiddleware,
  NoticiaController.create
);

// atualizar notícia (admin)
router.put(
  '/noticias/:id',
  authMiddleware,
  adminMiddleware,
  NoticiaController.update
);

// excluir notícia (admin)
router.delete(
  '/noticias/:id',
  authMiddleware,
  adminMiddleware,
  NoticiaController.remove
);

module.exports = router;
