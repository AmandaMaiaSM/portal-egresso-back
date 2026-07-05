/**Controller das notícias**/

const NoticiaService =
  require('../services/noticiaService');
const { opcoesPaginacao } = require('../utils/paginacao');

class NoticiaController {

  // criar notícia (admin)
  static async create(req, res) {

    try {

      const noticia =
        await NoticiaService.createNoticia(
          req.body,
          req.user.id
        );

      res.status(201).json({
        message: 'Notícia criada com sucesso',
        noticia
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar notícias publicadas (área pública)
  static async getPublicadas(req, res) {

    try {

      const limit = req.query.limit
        ? Number(req.query.limit)
        : null;

      const noticias =
        await NoticiaService.getPublicadas(limit);

      res.json(noticias);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // listar todas as notícias (admin)
  static async getTodas(req, res) {

    try {

      const noticias =
        await NoticiaService.getTodas(
          opcoesPaginacao(req.query),
          req.query
        );

      res.json(noticias);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // detalhe de notícia publicada (área pública)
  static async getById(req, res) {

    try {

      const noticia =
        await NoticiaService.getPublicadaById(
          req.params.id
        );

      res.json(noticia);

    } catch (error) {

      res.status(404).json({
        error: error.message
      });

    }

  }

  // atualizar notícia (admin)
  static async update(req, res) {

    try {

      const noticia =
        await NoticiaService.updateNoticia(
          req.params.id,
          req.body
        );

      res.json({
        message: 'Notícia atualizada com sucesso',
        noticia
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // excluir notícia (admin)
  static async remove(req, res) {

    try {

      await NoticiaService.deleteNoticia(
        req.params.id
      );

      res.json({
        message: 'Notícia excluída com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = NoticiaController;
