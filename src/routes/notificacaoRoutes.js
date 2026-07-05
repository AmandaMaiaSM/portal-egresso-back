/**Rotas das notificações in-app**/

const express = require('express');

const router = express.Router();

const authMiddleware = require('../middlewares/authMiddleware');
const NotificacaoController = require('../controllers/notificacaoController');

// contador de não lidas (para o sino) — antes de "/:id"
router.get('/notificacoes/contador', authMiddleware, NotificacaoController.contador);

// listar as notificações do usuário logado
router.get('/notificacoes', authMiddleware, NotificacaoController.listar);

// marcar todas como lidas
router.put('/notificacoes/lidas', authMiddleware, NotificacaoController.marcarTodasLidas);

// marcar uma como lida
router.put('/notificacoes/:id/lida', authMiddleware, NotificacaoController.marcarLida);

module.exports = router;
