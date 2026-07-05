/**Rotas de depoimentos**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');
const adminMiddleware =
  require('../middlewares/adminMiddleware');

const DepoimentoController =
  require('../controllers/depoimentoController');

// listar todos (admin) — antes de "/depoimentos"
router.get(
  '/depoimentos/admin',
  authMiddleware,
  adminMiddleware,
  DepoimentoController.getTodos
);

// listar os próprios depoimentos (aluno)
router.get(
  '/depoimentos/meus',
  authMiddleware,
  DepoimentoController.getMeus
);

// aluno edita o próprio depoimento pendente
router.put(
  '/depoimentos/:id/meu',
  authMiddleware,
  DepoimentoController.updateByAluno
);

// listar aprovados (PÚBLICO)
router.get(
  '/depoimentos',
  DepoimentoController.getAprovados
);

// enviar depoimento (aluno)
router.post(
  '/depoimentos',
  authMiddleware,
  DepoimentoController.create
);

// aprovar / editar (admin)
router.put(
  '/depoimentos/:id',
  authMiddleware,
  adminMiddleware,
  DepoimentoController.update
);

// excluir (admin)
router.delete(
  '/depoimentos/:id',
  authMiddleware,
  adminMiddleware,
  DepoimentoController.remove
);

module.exports = router;
