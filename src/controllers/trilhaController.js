/**Controller das trilhas de cursos**/

const TrilhaService = require('../services/trilhaService');

class TrilhaController {

  // criar (admin)
  static async create(req, res) {
    try {
      const trilha = await TrilhaService.criar(req.body);
      res.status(201).json({ message: 'Trilha criada com sucesso', trilha });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // listar todas (admin — ativas + inativas)
  static async getTodas(req, res) {
    try {
      const trilhas = await TrilhaService.getTodas();
      res.json(trilhas);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // listar ativas (área pública)
  static async getAtivas(req, res) {
    try {
      const trilhas = await TrilhaService.getAtivas();
      res.json(trilhas);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // progresso do aluno logado em todas as trilhas
  static async getMeuProgresso(req, res) {
    try {
      if (req.user.tipo !== 'aluno') {
        return res.status(403).json({ error: 'Apenas alunos têm progresso em trilhas' });
      }
      const progresso = await TrilhaService.getProgressoAluno(req.user.id);
      res.json(progresso);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // detalhe da trilha com módulos → conteúdos (área pública)
  static async getById(req, res) {
    try {
      const trilha = await TrilhaService.getById(req.params.id);
      res.json(trilha);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  // atualizar (admin)
  static async update(req, res) {
    try {
      const trilha = await TrilhaService.atualizar(req.params.id, req.body);
      res.json({ message: 'Trilha atualizada com sucesso', trilha });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // excluir (admin)
  static async remove(req, res) {
    try {
      await TrilhaService.deletar(req.params.id);
      res.json({ message: 'Trilha excluída com sucesso' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // inscrever o aluno na trilha
  static async updateProgresso(req, res) {
    try {
      if (req.user.tipo !== 'aluno') {
        return res.status(403).json({ error: 'Apenas alunos podem registrar progresso' });
      }
      const progresso = await TrilhaService.atualizarProgresso(req.user.id, req.params.id);
      res.json({ message: 'Inscrito na trilha', progresso });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // marcar/desmarcar conteúdo como assistido (aluno)
  static async marcarConteudo(req, res) {
    try {
      if (req.user.tipo !== 'aluno') {
        return res.status(403).json({ error: 'Apenas alunos podem registrar progresso' });
      }
      const resultado = await TrilhaService.marcarConteudo(
        req.user.id,
        req.params.conteudoId,
        req.body.assistido !== false
      );
      res.json({ message: 'Progresso atualizado', ...resultado });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

}

module.exports = TrilhaController;
