/**Regras de negócio dos slides do carrossel**/

const Slide = require('../models/Slide');

class SlideService {

  // criar slide (admin)
  static async criar(data) {

    return await Slide.create({
      titulo: data.titulo,
      subtitulo: data.subtitulo,
      imagem_url: data.imagem_url,
      link: data.link,
      ordem: data.ordem,
      ativo: data.ativo
    });

  }

  // listar ativos ordenados (área pública)
  static async getAtivos() {

    return await Slide.findAll({
      where: { ativo: true },
      order: [['ordem', 'ASC']]
    });

  }

  // listar todos (admin)
  static async getTodos() {

    return await Slide.findAll({
      order: [['ordem', 'ASC']]
    });

  }

  // atualizar / reordenar (admin)
  static async atualizar(id, data) {

    const slide = await Slide.findByPk(id);

    if (!slide) {
      throw new Error('Slide não encontrado');
    }

    return await slide.update(data);

  }

  // excluir (admin)
  static async deletar(id) {

    const slide = await Slide.findByPk(id);

    if (!slide) {
      throw new Error('Slide não encontrado');
    }

    await slide.destroy();

  }

}

module.exports = SlideService;
