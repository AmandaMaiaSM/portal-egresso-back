/**Controller das unidades**/

const UnidadeService =
  require('../services/unidadeService');

class UnidadeController {

  // criar (admin)
  static async create(req, res) {

    try {

      const unidade =
        await UnidadeService.criar(req.body);

      res.status(201).json({
        message: 'Unidade criada com sucesso',
        unidade
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar (área pública)
  static async getTodas(req, res) {

    try {

      const unidades =
        await UnidadeService.getTodas();

      res.json(unidades);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // atualizar (admin)
  static async update(req, res) {

    try {

      const unidade =
        await UnidadeService.atualizar(
          req.params.id,
          req.body
        );

      res.json({
        message: 'Unidade atualizada com sucesso',
        unidade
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

      await UnidadeService.deletar(req.params.id);

      res.json({
        message: 'Unidade excluída com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = UnidadeController;
