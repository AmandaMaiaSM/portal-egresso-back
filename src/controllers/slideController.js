/**Controller dos slides do carrossel**/

const SlideService =
  require('../services/slideService');

class SlideController {

  // criar (admin)
  static async create(req, res) {

    try {

      const slide =
        await SlideService.criar(req.body);

      res.status(201).json({
        message: 'Slide criado com sucesso',
        slide
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar ativos (área pública)
  static async getAtivos(req, res) {

    try {

      const slides =
        await SlideService.getAtivos();

      res.json(slides);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // listar todos (admin)
  static async getTodos(req, res) {

    try {

      const slides =
        await SlideService.getTodos();

      res.json(slides);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // atualizar / reordenar (admin)
  static async update(req, res) {

    try {

      const slide =
        await SlideService.atualizar(
          req.params.id,
          req.body
        );

      res.json({
        message: 'Slide atualizado com sucesso',
        slide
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

      await SlideService.deletar(req.params.id);

      res.json({
        message: 'Slide excluído com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = SlideController;
