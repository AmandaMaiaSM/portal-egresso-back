/**Rotas das unidades**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');
const adminMiddleware =
  require('../middlewares/adminMiddleware');

const UnidadeController =
  require('../controllers/unidadeController');

// listar (PÚBLICO)
router.get(
  '/unidades',
  UnidadeController.getTodas
);

// criar (admin)
router.post(
  '/unidades',
  authMiddleware,
  adminMiddleware,
  UnidadeController.create
);

// atualizar (admin)
router.put(
  '/unidades/:id',
  authMiddleware,
  adminMiddleware,
  UnidadeController.update
);

// excluir (admin)
router.delete(
  '/unidades/:id',
  authMiddleware,
  adminMiddleware,
  UnidadeController.remove
);

module.exports = router;
