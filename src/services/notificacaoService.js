/**Regras de negócio das notificações in-app**/

const Notificacao = require('../models/Notificacao');

class NotificacaoService {

  // cria uma notificação (best-effort: nunca derruba o fluxo principal)
  static async criar({ usuario_id, tipo, titulo, texto, link }) {
    try {
      if (!usuario_id) return null;
      return await Notificacao.create({ usuario_id, tipo, titulo, texto, link });
    } catch (e) {
      console.warn('[notificacao] falha ao criar:', e.message);
      return null;
    }
  }

  // últimas notificações do usuário
  static async listar(usuario_id) {
    return await Notificacao.findAll({
      where: { usuario_id },
      order: [['id', 'DESC']],
      limit: 50
    });
  }

  // quantidade de não lidas (para o badge do sino)
  static async contador(usuario_id) {
    const total = await Notificacao.count({
      where: { usuario_id, lida: false }
    });
    return { total };
  }

  // marca uma notificação como lida (somente do próprio usuário)
  static async marcarLida(id, usuario_id) {
    const notif = await Notificacao.findByPk(id);
    if (!notif || notif.usuario_id !== usuario_id) {
      throw new Error('Notificação não encontrada');
    }
    await notif.update({ lida: true });
    return notif;
  }

  // marca todas como lidas
  static async marcarTodasLidas(usuario_id) {
    await Notificacao.update({ lida: true }, { where: { usuario_id, lida: false } });
  }

}

module.exports = NotificacaoService;
