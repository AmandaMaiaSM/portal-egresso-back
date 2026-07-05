/**Rotas de dashboard da empresa (funil + série das próprias vagas)**/

const express = require('express');

const router = express.Router();

const authMiddleware = require('../middlewares/authMiddleware');
const DashboardService = require('../services/dashboardService');

router.get('/empresa/dashboard', authMiddleware, async (req, res) => {
  try {
    if (req.user.tipo !== 'empresa' && req.user.tipo !== 'admin') {
      return res.status(403).json({ error: 'Apenas empresas têm dashboard' });
    }
    const meses = Number(req.query.meses) || 6;
    const dados = await DashboardService.getEmpresa(req.user.id, meses);
    res.json(dados);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
