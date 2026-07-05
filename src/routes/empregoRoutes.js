/**Rotas de empregos**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');
const adminMiddleware =
  require('../middlewares/adminMiddleware');

const EmpregoController =
  require('../controllers/empregoController');

// histórico do aluno logado — antes de rotas com :id
router.get(
  '/empregos/meus',
  authMiddleware,
  EmpregoController.getMeus
);

// contratações da empresa logada
router.get(
  '/empregos/empresa',
  authMiddleware,
  EmpregoController.getDaEmpresa
);

// listar todos (admin)
router.get(
  '/empregos',
  authMiddleware,
  adminMiddleware,
  EmpregoController.getAll
);

// registrar contratação (empresa)
router.post(
  '/empregos',
  authMiddleware,
  EmpregoController.contratar
);

// atualizar (empresa dona ou admin)
router.put(
  '/empregos/:id',
  authMiddleware,
  EmpregoController.update
);

// excluir conexão (admin)
router.delete(
  '/empregos/:id',
  authMiddleware,
  adminMiddleware,
  EmpregoController.remove
);

module.exports = router;
