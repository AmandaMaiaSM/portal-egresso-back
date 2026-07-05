const { Router } = require('express');
const multer = require('multer');
const CursoController = require('../controllers/cursoController');
const authMiddleware  = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// público — qualquer um pode listar os cursos
router.get('/cursos', CursoController.listar);

// importar em massa — deve vir antes de /:id para não colidir
router.post('/cursos/importar', authMiddleware, adminMiddleware, upload.single('arquivo'), CursoController.importarExcel);

// admin — apenas administradores podem criar/editar/excluir
router.post  ('/cursos',     authMiddleware, adminMiddleware, CursoController.criar);
router.put   ('/cursos/:id', authMiddleware, adminMiddleware, CursoController.editar);
router.delete('/cursos/:id', authMiddleware, adminMiddleware, CursoController.excluir);

module.exports = router;
