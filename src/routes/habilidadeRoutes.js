const { Router } = require('express');
const multer = require('multer');
const HabilidadeController = require('../controllers/habilidadeController');
const authMiddleware  = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// público — qualquer um pode listar as habilidades
router.get('/habilidades', HabilidadeController.listar);

// importar em massa — deve vir antes de /:id para não colidir
router.post('/habilidades/importar', authMiddleware, adminMiddleware, upload.single('arquivo'), HabilidadeController.importarExcel);

// admin — apenas administradores podem criar/editar/excluir
router.post  ('/habilidades',     authMiddleware, adminMiddleware, HabilidadeController.criar);
router.put   ('/habilidades/:id', authMiddleware, adminMiddleware, HabilidadeController.editar);
router.delete('/habilidades/:id', authMiddleware, adminMiddleware, HabilidadeController.excluir);

module.exports = router;
