/**Controller dos depoimentos**/

const DepoimentoService =
  require('../services/depoimentoService');
const { opcoesPaginacao } = require('../utils/paginacao');

class DepoimentoController {

  // enviar depoimento (aluno)
  static async create(req, res) {

    try {

      if (req.user.tipo !== 'aluno') {
        return res.status(403).json({
          error: 'Apenas alunos podem enviar depoimentos'
        });
      }

      const depoimento =
        await DepoimentoService.criar(
          req.body,
          req.user.id
        );

      res.status(201).json({
        message: 'Depoimento enviado para aprovação',
        depoimento
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar os próprios depoimentos (aluno)
  static async getMeus(req, res) {

    try {

      const depoimentos = await DepoimentoService.getMeus(req.user.id);
      res.json(depoimentos);

    } catch (error) {

      res.status(500).json({ error: error.message });

    }

  }

  // aluno edita o próprio depoimento pendente
  static async updateByAluno(req, res) {

    try {

      const depoimento = await DepoimentoService.atualizarPeloAluno(
        req.params.id,
        req.user.id,
        req.body
      );

      res.json({ message: 'Depoimento atualizado.', depoimento });

    } catch (error) {

      res.status(400).json({ error: error.message });

    }

  }

  // listar aprovados (área pública)
  static async getAprovados(req, res) {

    try {

      const depoimentos =
        await DepoimentoService.getAprovados();

      res.json(depoimentos);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // listar todos (admin)
  static async getTodos(req, res) {

    try {

      const depoimentos =
        await DepoimentoService.getTodos(
          opcoesPaginacao(req.query),
          req.query
        );

      res.json(depoimentos);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // aprovar / editar (admin)
  static async update(req, res) {

    try {

      const depoimento =
        await DepoimentoService.atualizar(
          req.params.id,
          req.body
        );

      res.json({
        message: 'Depoimento atualizado com sucesso',
        depoimento
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // excluir (admin)
  static async remove(req, res) {

    try {

      await DepoimentoService.deletar(req.params.id);

      res.json({
        message: 'Depoimento excluído com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = DepoimentoController;
