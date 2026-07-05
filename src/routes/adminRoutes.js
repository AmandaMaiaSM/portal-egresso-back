/**Rotas do painel administrativo**/

const express = require('express');

const router = express.Router();

const authMiddleware =
  require('../middlewares/authMiddleware');
const adminMiddleware =
  require('../middlewares/adminMiddleware');

const AdminController =
  require('../controllers/adminController');

// estatísticas do dashboard (admin)
router.get(
  '/admin/dashboard',
  authMiddleware,
  adminMiddleware,
  AdminController.dashboard
);

module.exports = router;
