/**Rotas de candidatura**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');
const adminMiddleware =
  require('../middlewares/adminMiddleware');

const CandidaturaController =
  require('../controllers/candidaturaController');

// candidaturas do aluno logado — antes de rotas com :id
router.get(
  '/candidaturas/minhas',
  authMiddleware,
  CandidaturaController.getMinhas
);

// candidatos de uma vaga (empresa dona ou admin)
router.get(
  '/candidaturas/vaga/:vagaId',
  authMiddleware,
  CandidaturaController.getPorVaga
);

// listar todas as candidaturas (admin)
router.get(
  '/candidaturas',
  authMiddleware,
  adminMiddleware,
  CandidaturaController.getAll
);

// candidatar-se a uma vaga (aluno)
router.post(
  '/candidaturas',
  authMiddleware,
  CandidaturaController.create
);

// mover várias candidaturas de uma vez (empresa/admin) — antes de "/:id"
router.put(
  '/candidaturas/mover-lote',
  authMiddleware,
  CandidaturaController.moverLote
);

// mover a candidatura de etapa (empresa dona ou admin)
router.put(
  '/candidaturas/:id/etapa',
  authMiddleware,
  CandidaturaController.moverEtapa
);

// agendar entrevista (empresa dona ou admin)
router.put(
  '/candidaturas/:id/entrevista',
  authMiddleware,
  CandidaturaController.agendarEntrevista
);

// aluno confirma/recusa entrevista
router.put(
  '/candidaturas/:id/entrevista/confirmar',
  authMiddleware,
  CandidaturaController.confirmarEntrevista
);

// chat da candidatura (participantes)
router.get(
  '/candidaturas/:id/mensagens',
  authMiddleware,
  CandidaturaController.getMensagens
);

router.post(
  '/candidaturas/:id/mensagens',
  authMiddleware,
  CandidaturaController.postMensagem
);

// cancelar candidatura (aluno dono ou admin)
router.delete(
  '/candidaturas/:id',
  authMiddleware,
  CandidaturaController.remove
);

module.exports = router;
