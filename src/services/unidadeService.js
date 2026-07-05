/**Regras de negócio das unidades**/

const Unidade = require('../models/Unidade');

class UnidadeService {

  // criar (admin)
  static async criar(data) {

    return await Unidade.create({
      nome: data.nome,
      cidade: data.cidade,
      estado: data.estado,
      ativo: data.ativo
    });

  }

  // listar (área pública)
  static async getTodas() {

    return await Unidade.findAll({
      order: [['nome', 'ASC']]
    });

  }

  // atualizar (admin)
  static async atualizar(id, data) {

    const unidade = await Unidade.findByPk(id);

    if (!unidade) {
      throw new Error('Unidade não encontrada');
    }

    return await unidade.update(data);

  }

  // excluir (admin)
  static async deletar(id) {

    const unidade = await Unidade.findByPk(id);

    if (!unidade) {
      throw new Error('Unidade não encontrada');
    }

    await unidade.destroy();

  }

}

module.exports = UnidadeService;
