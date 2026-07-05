/**Controller do painel administrativo**/

const AdminService =
  require('../services/adminService');
const DashboardService =
  require('../services/dashboardService');

class AdminController {

  // estatísticas do dashboard (admin): KPIs + funil + série temporal
  static async dashboard(req, res) {

    try {

      const meses = Number(req.query.meses) || 6;

      const [dados, graficos] = await Promise.all([
        AdminService.getDashboard(),
        DashboardService.getAdmin(meses)
      ]);

      res.json({ ...dados, ...graficos });

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

}

module.exports = AdminController;
