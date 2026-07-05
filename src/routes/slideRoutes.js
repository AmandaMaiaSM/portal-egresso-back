/**Rotas dos slides do carrossel**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');
const adminMiddleware =
  require('../middlewares/adminMiddleware');

const SlideController =
  require('../controllers/slideController');

// listar todos (admin) — antes de "/slides"
router.get(
  '/slides/admin',
  authMiddleware,
  adminMiddleware,
  SlideController.getTodos
);

// listar ativos (PÚBLICO)
router.get(
  '/slides',
  SlideController.getAtivos
);

// criar (admin)
router.post(
  '/slides',
  authMiddleware,
  adminMiddleware,
  SlideController.create
);

// atualizar / reordenar (admin)
router.put(
  '/slides/:id',
  authMiddleware,
  adminMiddleware,
  SlideController.update
);

// excluir (admin)
router.delete(
  '/slides/:id',
  authMiddleware,
  adminMiddleware,
  SlideController.remove
);

module.exports = router;
