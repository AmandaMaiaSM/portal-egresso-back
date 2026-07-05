/**Regras de negócio do emprego**/

const Emprego = require('../models/Emprego');
const User = require('../models/User');
const Vaga = require('../models/Vaga');

class EmpregoService {

  // registrar contratação
  static async contratar(
    aluno_id,
    empresa_id,
    vaga_id,
    data_contratacao
  ) {

    return await Emprego.create({
      aluno_id,
      empresa_id,
      vaga_id,
      data_contratacao: data_contratacao || new Date()
    });

  }

  // listar todos os empregos (admin) — com aluno, empresa e vaga
  static async getTodos() {

    return await Emprego.findAll({
      include: [
        { model: User, as: 'aluno', attributes: ['id', 'nome', 'email'] },
        { model: User, as: 'empresa', attributes: ['id', 'nome', 'email'] },
        { model: Vaga, as: 'vaga', attributes: ['id', 'titulo'] }
      ]
    });

  }

  // histórico do aluno logado
  static async getDoAluno(aluno_id) {

    return await Emprego.findAll({
      where: { aluno_id },
      include: [
        { model: User, as: 'empresa', attributes: ['id', 'nome'] },
        { model: Vaga, as: 'vaga', attributes: ['id', 'titulo'] }
      ]
    });

  }

  // contratações da empresa logada
  static async getDaEmpresa(empresa_id) {

    return await Emprego.findAll({
      where: { empresa_id },
      include: [
        { model: User, as: 'aluno', attributes: ['id', 'nome', 'email'] },
        { model: Vaga, as: 'vaga', attributes: ['id', 'titulo'] }
      ]
    });

  }

  // excluir registro de conexão/emprego (admin)
  static async deletar(id) {

    const emprego = await Emprego.findByPk(id);

    if (!emprego) {
      throw new Error('Registro de emprego não encontrado');
    }

    await emprego.destroy();

  }

  // atualizar (ex: registrar data de desligamento)
  static async atualizar(id, data, user) {

    const emprego = await Emprego.findByPk(id);

    if (!emprego) {
      throw new Error('Registro de emprego não encontrado');
    }

    const ehDono = emprego.empresa_id === user.id;
    const ehAdmin = user.tipo === 'admin';

    if (!ehDono && !ehAdmin) {
      throw new Error('Sem permissão para alterar este registro');
    }

    return await emprego.update({
      data_desligamento: data.data_desligamento
    });

  }

}

module.exports = EmpregoService;
