/**Rotas das vagas**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');

const VagaController =
  require('../controllers/vagaController');

// criar vaga (empresa)
router.post(
  '/vagas',
  authMiddleware,
  VagaController.create
);

// listar vagas (empresa: as suas; admin/aluno: todas)
router.get(
  '/vagas',
  authMiddleware,
  VagaController.getAll
);

// vagas compatíveis com o curso do aluno
// (precisa vir ANTES de "/vagas/:id" para não ser capturada como id)
router.get(
  '/vagas/compativeis',
  authMiddleware,
  VagaController.getCompativeis
);

// detalhe de uma vaga
router.get(
  '/vagas/:id',
  authMiddleware,
  VagaController.getById
);

// atualizar vaga (empresa dona)
router.put(
  '/vagas/:id',
  authMiddleware,
  VagaController.update
);

// excluir vaga (empresa dona ou admin)
router.delete(
  '/vagas/:id',
  authMiddleware,
  VagaController.remove
);

module.exports = router;
