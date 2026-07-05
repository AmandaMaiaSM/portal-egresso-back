/**
 * Fábrica de serviço para catálogos simples (nome + identificador único),
 * reutilizada por Curso e Habilidade. Centraliza o CRUD e a importação
 * por Excel, eliminando a duplicação que existia nos controllers.
 */

const { lerCatalogoExcel } = require('../utils/planilha');

// erro com status HTTP associado, para o controller traduzir a resposta
class ServiceError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function criarCatalogoService(Model, rotulo) {

  const jaExiste = 'Já existe ' + rotulo.artigo + ' ' + rotulo.singular +
    ' com esse identificador.';
  const naoEncontrado = rotulo.singularMaiusculo + ' não encontrad' + rotulo.genero + '.';

  return {

    listar() {
      return Model.findAll({ order: [['nome', 'ASC']] });
    },

    async criar({ nome, identificador }) {
      if (!nome || !identificador) {
        throw new ServiceError(400, 'Nome e identificador são obrigatórios.');
      }

      const existente = await Model.findOne({ where: { identificador } });
      if (existente) {
        throw new ServiceError(409, jaExiste);
      }

      return Model.create({ nome, identificador });
    },

    async editar(id, { nome, identificador }) {
      const registro = await Model.findByPk(id);
      if (!registro) {
        throw new ServiceError(404, naoEncontrado);
      }

      if (identificador && identificador !== registro.identificador) {
        const existente = await Model.findOne({ where: { identificador } });
        if (existente) {
          throw new ServiceError(409, jaExiste);
        }
      }

      await registro.update({ nome, identificador });
      return registro;
    },

    async importarExcel(buffer) {
      if (!buffer) {
        throw new ServiceError(400, 'Arquivo não enviado.');
      }

      const { total, validos } = lerCatalogoExcel(buffer);

      if (total === 0) {
        throw new ServiceError(400, 'Planilha vazia.');
      }
      if (validos.length === 0) {
        throw new ServiceError(400, 'Nenhuma linha com coluna "nome" preenchida.');
      }

      await Model.bulkCreate(validos, { ignoreDuplicates: true });
      return { importados: validos.length, total };
    },

    async excluir(id) {
      const registro = await Model.findByPk(id);
      if (!registro) {
        throw new ServiceError(404, naoEncontrado);
      }
      await registro.destroy();
    },

  };
}

module.exports = { criarCatalogoService, ServiceError };
