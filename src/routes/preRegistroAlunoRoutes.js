const express = require('express');
const multer = require('multer');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const PreRegistroAlunoController = require('../controllers/preRegistroAlunoController');

router.get('/pre-registro-aluno', authMiddleware, adminMiddleware, PreRegistroAlunoController.listar);
router.get('/pre-registro-aluno/:id', authMiddleware, adminMiddleware, PreRegistroAlunoController.buscarPorId);
router.post('/pre-registro-aluno', authMiddleware, adminMiddleware, PreRegistroAlunoController.criar);
router.put('/pre-registro-aluno/:id', authMiddleware, adminMiddleware, PreRegistroAlunoController.atualizar);
router.delete('/pre-registro-aluno/:id', authMiddleware, adminMiddleware, PreRegistroAlunoController.deletar);

router.post(
  '/pre-registro-aluno/importar',
  authMiddleware,
  adminMiddleware,
  upload.single('arquivo'),
  PreRegistroAlunoController.importarExcel
);

module.exports = router;
