/**Rotas dos diretores**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');
const adminMiddleware =
  require('../middlewares/adminMiddleware');

const DiretorController =
  require('../controllers/diretorController');

// listar (admin), filtrável por ?unidade_id=
router.get(
  '/diretores',
  authMiddleware,
  adminMiddleware,
  DiretorController.getTodos
);

// criar (admin)
router.post(
  '/diretores',
  authMiddleware,
  adminMiddleware,
  DiretorController.create
);

// atualizar (admin)
router.put(
  '/diretores/:id',
  authMiddleware,
  adminMiddleware,
  DiretorController.update
);

// excluir (admin)
router.delete(
  '/diretores/:id',
  authMiddleware,
  adminMiddleware,
  DiretorController.remove
);

module.exports = router;
