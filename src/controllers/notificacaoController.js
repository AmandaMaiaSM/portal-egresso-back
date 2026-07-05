/**Controller das notificações in-app**/

const NotificacaoService = require('../services/notificacaoService');

class NotificacaoController {

  static async listar(req, res) {
    try {
      res.json(await NotificacaoService.listar(req.user.id));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async contador(req, res) {
    try {
      res.json(await NotificacaoService.contador(req.user.id));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async marcarLida(req, res) {
    try {
      const notif = await NotificacaoService.marcarLida(req.params.id, req.user.id);
      res.json(notif);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async marcarTodasLidas(req, res) {
    try {
      await NotificacaoService.marcarTodasLidas(req.user.id);
      res.json({ message: 'Notificações marcadas como lidas' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

}

module.exports = NotificacaoController;
