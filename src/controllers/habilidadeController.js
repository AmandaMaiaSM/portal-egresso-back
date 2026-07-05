/**Controller de habilidades**/

const HabilidadeService = require('../services/habilidadeService');

// traduz erros de serviço (com status) em resposta HTTP
function responderErro(res, err, fallback) {
  if (err && err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  return res.status(500).json({ error: fallback });
}

class HabilidadeController {

  // GET /habilidades — lista todas (público)
  static async listar(req, res) {
    try {
      res.json(await HabilidadeService.listar());
    } catch (err) {
      responderErro(res, err, 'Erro ao listar habilidades.');
    }
  }

  // POST /habilidades — criar (admin)
  static async criar(req, res) {
    try {
      const habilidade = await HabilidadeService.criar(req.body);
      res.status(201).json(habilidade);
    } catch (err) {
      responderErro(res, err, 'Erro ao criar habilidade.');
    }
  }

  // PUT /habilidades/:id — editar (admin)
  static async editar(req, res) {
    try {
      const habilidade = await HabilidadeService.editar(req.params.id, req.body);
      res.json(habilidade);
    } catch (err) {
      responderErro(res, err, 'Erro ao editar habilidade.');
    }
  }

  // POST /habilidades/importar — importar em massa via Excel (admin)
  static async importarExcel(req, res) {
    try {
      const resultado = await HabilidadeService.importarExcel(req.file && req.file.buffer);
      res.status(201).json(resultado);
    } catch (err) {
      responderErro(res, err, 'Erro ao importar arquivo.');
    }
  }

  // DELETE /habilidades/:id — excluir (admin)
  static async excluir(req, res) {
    try {
      await HabilidadeService.excluir(req.params.id);
      res.json({ message: 'Habilidade excluída.' });
    } catch (err) {
      responderErro(res, err, 'Erro ao excluir habilidade.');
    }
  }
}

module.exports = HabilidadeController;
