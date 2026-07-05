/**Controller de cursos**/

const CursoService = require('../services/cursoService');

// traduz erros de serviço (com status) em resposta HTTP
function responderErro(res, err, fallback) {
  if (err && err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  return res.status(500).json({ error: fallback });
}

class CursoController {

  // GET /cursos — lista todos (público)
  static async listar(req, res) {
    try {
      res.json(await CursoService.listar());
    } catch (err) {
      responderErro(res, err, 'Erro ao listar cursos.');
    }
  }

  // POST /cursos — criar (admin)
  static async criar(req, res) {
    try {
      const curso = await CursoService.criar(req.body);
      res.status(201).json(curso);
    } catch (err) {
      responderErro(res, err, 'Erro ao criar curso.');
    }
  }

  // PUT /cursos/:id — editar (admin)
  static async editar(req, res) {
    try {
      const curso = await CursoService.editar(req.params.id, req.body);
      res.json(curso);
    } catch (err) {
      responderErro(res, err, 'Erro ao editar curso.');
    }
  }

  // POST /cursos/importar — importar em massa via Excel (admin)
  static async importarExcel(req, res) {
    try {
      const resultado = await CursoService.importarExcel(req.file && req.file.buffer);
      res.status(201).json(resultado);
    } catch (err) {
      responderErro(res, err, 'Erro ao importar arquivo.');
    }
  }

  // DELETE /cursos/:id — excluir (admin)
  static async excluir(req, res) {
    try {
      await CursoService.excluir(req.params.id);
      res.json({ message: 'Curso excluído.' });
    } catch (err) {
      responderErro(res, err, 'Erro ao excluir curso.');
    }
  }
}

module.exports = CursoController;
