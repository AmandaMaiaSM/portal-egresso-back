/**Controller das vagas**/

const VagaService =
  require('../services/vagaService');
const { opcoesPaginacao } = require('../utils/paginacao');

class VagaController {

  // criar vaga
  static async create(req, res) {

    try {

      // validar empresa
      if (req.user.tipo !== 'empresa') {

        return res.status(403).json({
          error: 'Apenas empresas podem cadastrar vagas'
        });

      }

      const vaga =
        await VagaService.createVaga(
          req.body,
          req.user.id
        );

      res.status(201).json({
        message: 'Vaga criada com sucesso',
        vaga
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar vagas
  static async getAll(req, res) {

    try {

      const vagas =
        await VagaService.getAll(
          req.user,
          opcoesPaginacao(req.query),
          req.query
        );

      res.json(vagas);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // vagas compatíveis com o curso do aluno logado
  static async getCompativeis(req, res) {

    try {

      // validar aluno
      if (req.user.tipo !== 'aluno') {

        return res.status(403).json({
          error: 'Apenas alunos têm vagas compatíveis'
        });

      }

      const vagas =
        await VagaService.getCompativeis(req.user.id, req.query);

      res.json(vagas);

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // buscar vaga por ID
  static async getById(req, res) {

    try {

      const vaga =
        await VagaService.getById(req.params.id);

      res.json(vaga);

    } catch (error) {

      res.status(404).json({
        error: error.message
      });

    }

  }

  // atualizar vaga
  static async update(req, res) {

    try {

      const vaga =
        await VagaService.updateVaga(
          req.params.id,
          req.body,
          req.user
        );

      res.json({
        message: 'Vaga atualizada com sucesso',
        vaga
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // excluir vaga
  static async remove(req, res) {

    try {

      await VagaService.deleteVaga(
        req.params.id,
        req.user
      );

      res.json({
        message: 'Vaga excluída com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = VagaController;
