/**Regras de negócio dos depoimentos**/

const { Op } = require('sequelize');

const Depoimento = require('../models/Depoimento');
const User = require('../models/User');

const { envelope } = require('../utils/paginacao');

class DepoimentoService {

  // criar depoimento (aluno) — nasce pendente de aprovação
  static async criar(data, aluno_id) {

    const total = await Depoimento.count({ where: { aluno_id } });
    if (total >= 10) {
      throw new Error('Limite de 10 depoimentos atingido.');
    }

    return await Depoimento.create({
      aluno_id,
      texto: data.texto,
      foto_url: data.foto_url,
      aprovado: false
    });

  }

  // listar depoimentos do próprio aluno
  static async getMeus(aluno_id) {

    return await Depoimento.findAll({
      where: { aluno_id },
      order: [['id', 'DESC']]
    });

  }

  // aluno edita o próprio depoimento — só enquanto estiver pendente
  static async atualizarPeloAluno(id, aluno_id, data) {

    const depoimento = await Depoimento.findOne({ where: { id, aluno_id } });

    if (!depoimento) {
      throw new Error('Depoimento não encontrado.');
    }

    if (depoimento.aprovado) {
      throw new Error('Depoimento já publicado não pode ser editado.');
    }

    return await depoimento.update({ texto: data.texto });

  }

  // listar aprovados (área pública)
  // depoimentos de aluno desativado ficam ocultos (não são apagados: voltam
  // a aparecer se o aluno for reativado; o admin continua vendo todos)
  static async getAprovados() {

    return await Depoimento.findAll({
      where: { aprovado: true },
      include: [
        {
          model: User,
          as: 'aluno',
          attributes: ['id', 'nome', 'avatar_url', 'curso'],
          where: { ativo: true },
          required: true
        }
      ]
    });

  }

  // listar todos (admin)
  // opcoes (page/limit) opcional: quando ausente, retorna o array completo
  // filtros.q: busca pelo nome do aluno autor
  static async getTodos(opcoes = null, filtros = {}) {

    const consulta = {
      include: [
        {
          model: User,
          as: 'aluno',
          attributes: ['id', 'nome', 'avatar_url', 'curso'],
          // filtra pelo nome do aluno quando há busca
          required: !!filtros.q,
          ...(filtros.q
            ? { where: { nome: { [Op.like]: `%${filtros.q}%` } } }
            : {})
        }
      ],
      order: [['id', 'DESC']]
    };

    if (!opcoes) {
      return await Depoimento.findAll(consulta);
    }

    const { count, rows } = await Depoimento.findAndCountAll({
      ...consulta,
      limit: opcoes.limit,
      offset: opcoes.offset,
      distinct: true
    });

    return envelope(rows, count, opcoes);

  }

  // aprovar / editar (admin)
  static async atualizar(id, data) {

    const depoimento = await Depoimento.findByPk(id);

    if (!depoimento) {
      throw new Error('Depoimento não encontrado');
    }

    return await depoimento.update(data);

  }

  // excluir (admin)
  static async deletar(id) {

    const depoimento = await Depoimento.findByPk(id);

    if (!depoimento) {
      throw new Error('Depoimento não encontrado');
    }

    await depoimento.destroy();

  }

}

module.exports = DepoimentoService;
