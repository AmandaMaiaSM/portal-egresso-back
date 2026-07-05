/**Regras de negócio das notícias**/

const { Op } = require('sequelize');

const Noticia = require('../models/Noticia');

const { envelope } = require('../utils/paginacao');

class NoticiaService {

  // criar notícia
  static async createNoticia(data, admin_id) {

    return await Noticia.create({

      titulo: data.titulo,

      conteudo: data.conteudo,

      tag: data.tag,

      resumo: data.resumo,

      imagem_url: data.imagem_url,

      link_externo: data.link_externo,

      // se já nasce publicada, registra a data de publicação
      status: data.status || 'rascunho',

      data_publicacao:
        data.status === 'publicado'
          ? new Date()
          : null,

      admin_id

    });

  }

  // listar notícias publicadas (área pública)
  // aceita um limite opcional de quantos itens retornar
  static async getPublicadas(limit) {

    return await Noticia.findAll({
      where: { status: 'publicado' },
      order: [['data_publicacao', 'DESC']],
      limit: limit || undefined
    });

  }

  // listar todas as notícias (admin)
  // opcoes (page/limit) opcional: quando ausente, retorna o array completo
  // filtros.q: busca textual por título ou tag
  static async getTodas(opcoes = null, filtros = {}) {

    const where = {};

    if (filtros.q) {
      where[Op.or] = [
        { titulo: { [Op.iLike]: `%${filtros.q}%` } },
        { tag: { [Op.iLike]: `%${filtros.q}%` } }
      ];
    }

    const consulta = {
      where,
      order: [['createdAt', 'DESC']]
    };

    if (!opcoes) {
      return await Noticia.findAll(consulta);
    }

    const { count, rows } = await Noticia.findAndCountAll({
      ...consulta,
      limit: opcoes.limit,
      offset: opcoes.offset
    });

    return envelope(rows, count, opcoes);

  }

  // buscar notícia publicada por ID (área pública)
  static async getPublicadaById(id) {

    const noticia = await Noticia.findOne({
      where: {
        id,
        status: 'publicado'
      }
    });

    if (!noticia) {
      throw new Error('Notícia não encontrada');
    }

    return noticia;

  }

  // atualizar notícia (admin)
  static async updateNoticia(id, data) {

    const noticia = await Noticia.findByPk(id);

    if (!noticia) {
      throw new Error('Notícia não encontrada');
    }

    // ao publicar pela primeira vez, registra a data
    if (
      data.status === 'publicado' &&
      !noticia.data_publicacao
    ) {
      data.data_publicacao = new Date();
    }

    return await noticia.update(data);

  }

  // excluir notícia (admin)
  static async deleteNoticia(id) {

    const noticia = await Noticia.findByPk(id);

    if (!noticia) {
      throw new Error('Notícia não encontrada');
    }

    await noticia.destroy();

  }

}

module.exports = NoticiaService;
