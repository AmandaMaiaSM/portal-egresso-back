/**Regras de negócio dos diretores**/

const Diretor = require('../models/Diretor');
const Unidade = require('../models/Unidade');

class DiretorService {

  // criar (admin)
  static async criar(data) {

    return await Diretor.create({
      nome: data.nome,
      cargo: data.cargo,
      email: data.email,
      unidade_id: data.unidade_id
    });

  }

  // listar (admin), opcionalmente filtrando por unidade
  static async getTodos(unidade_id) {

    const where = {};

    if (unidade_id) {
      where.unidade_id = unidade_id;
    }

    return await Diretor.findAll({
      where,
      include: [
        { model: Unidade, as: 'unidade', attributes: ['id', 'nome'] }
      ]
    });

  }

  // atualizar (admin)
  static async atualizar(id, data) {

    const diretor = await Diretor.findByPk(id);

    if (!diretor) {
      throw new Error('Diretor não encontrado');
    }

    return await diretor.update(data);

  }

  // excluir (admin)
  static async deletar(id) {

    const diretor = await Diretor.findByPk(id);

    if (!diretor) {
      throw new Error('Diretor não encontrado');
    }

    await diretor.destroy();

  }

}

module.exports = DiretorService;
