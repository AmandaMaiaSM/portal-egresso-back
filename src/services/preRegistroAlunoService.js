const PreRegistroAluno = require('../models/PreRegistroAluno');

class PreRegistroAlunoService {

  static async listar() {
    return await PreRegistroAluno.findAll({ order: [['createdAt', 'DESC']] });
  }

  static async buscarPorId(id) {
    const registro = await PreRegistroAluno.findByPk(id);
    if (!registro) throw new Error('Registro não encontrado');
    return registro;
  }

  static async criar(data) {
    if (!data.cpf) throw new Error('CPF é obrigatório');
    return await PreRegistroAluno.create({ nome: data.nome, cpf: data.cpf });
  }

  static async atualizar(id, data) {
    const registro = await PreRegistroAluno.findByPk(id);
    if (!registro) throw new Error('Registro não encontrado');
    return await registro.update({ nome: data.nome, cpf: data.cpf });
  }

  static async deletar(id) {
    const registro = await PreRegistroAluno.findByPk(id);
    if (!registro) throw new Error('Registro não encontrado');
    await registro.destroy();
  }

  static async importarEmMassa(registros) {
    if (!Array.isArray(registros) || registros.length === 0) {
      throw new Error('Nenhum registro encontrado no arquivo');
    }

    const validos = registros
      .filter((r) => r.cpf)
      .map((r) => ({ nome: r.nome || null, cpf: String(r.cpf) }));

    if (validos.length === 0) throw new Error('Nenhum registro com CPF válido encontrado');

    await PreRegistroAluno.bulkCreate(validos, { ignoreDuplicates: true });

    return { importados: validos.length, total: registros.length };
  }

}

module.exports = PreRegistroAlunoService;
