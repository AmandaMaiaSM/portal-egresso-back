/**Controller de empregos**/

const EmpregoService =
  require('../services/empregoService');

class EmpregoController {

  // registrar contratação (empresa)
  static async contratar(req, res) {

    try {

      // apenas empresa
      if (req.user.tipo !== 'empresa') {

        return res.status(403).json({
          error: 'Apenas empresas podem contratar'
        });

      }

      const emprego =
        await EmpregoService.contratar(
          req.body.aluno_id,
          req.user.id,
          req.body.vaga_id,
          req.body.data_contratacao
        );

      res.status(201).json({
        message: 'Aluno contratado com sucesso',
        emprego
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar todos os empregos (admin)
  static async getAll(req, res) {

    try {

      const empregos =
        await EmpregoService.getTodos();

      res.json(empregos);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // histórico do aluno logado
  static async getMeus(req, res) {

    try {

      const empregos =
        await EmpregoService.getDoAluno(req.user.id);

      res.json(empregos);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // contratações da empresa logada
  static async getDaEmpresa(req, res) {

    try {

      const empregos =
        await EmpregoService.getDaEmpresa(req.user.id);

      res.json(empregos);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // excluir registro de conexão (admin)
  static async remove(req, res) {

    try {

      await EmpregoService.deletar(req.params.id);

      res.json({
        message: 'Registro de emprego removido com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // atualizar (data de desligamento)
  static async update(req, res) {

    try {

      const emprego =
        await EmpregoService.atualizar(
          req.params.id,
          req.body,
          req.user
        );

      res.json({
        message: 'Registro atualizado com sucesso',
        emprego
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = EmpregoController;
