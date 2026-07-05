/**Controller dos diretores**/

const DiretorService =
  require('../services/diretorService');

class DiretorController {

  // criar (admin)
  static async create(req, res) {

    try {

      const diretor =
        await DiretorService.criar(req.body);

      res.status(201).json({
        message: 'Diretor criado com sucesso',
        diretor
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar (admin), filtrável por ?unidade_id=
  static async getTodos(req, res) {

    try {

      const diretores =
        await DiretorService.getTodos(
          req.query.unidade_id
        );

      res.json(diretores);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // atualizar (admin)
  static async update(req, res) {

    try {

      const diretor =
        await DiretorService.atualizar(
          req.params.id,
          req.body
        );

      res.json({
        message: 'Diretor atualizado com sucesso',
        diretor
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

      await DiretorService.deletar(req.params.id);

      res.json({
        message: 'Diretor excluído com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = DiretorController;
