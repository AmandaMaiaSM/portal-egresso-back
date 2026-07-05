/**Regras de negócio das trilhas de cursos**/

const { Op } = require('sequelize');
const sequelize = require('../config/database');

const Trilha = require('../models/Trilha');
const Modulo = require('../models/Modulo');
const Conteudo = require('../models/Conteudo');
const ProgressoTrilha = require('../models/ProgressoTrilha');
const ProgressoConteudo = require('../models/ProgressoConteudo');

class TrilhaService {

  // ─── ADMIN ───────────────────────────────────────────────────────────────

  // valida imagem_url: aceita null, data URI de imagem, ou http(s) válido
  static _validarImagemUrl(valor) {
    if (valor === null || valor === undefined || valor === '') return null;

    if (typeof valor !== 'string') {
      throw new Error('imagem_url deve ser uma string');
    }

    if (valor.startsWith('data:')) {
      if (!/^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,/.test(valor)) {
        throw new Error('imagem_url: data URI precisa ser uma imagem válida (png, jpg, gif, webp ou svg)');
      }
      return valor;
    }

    let u;
    try {
      u = new URL(valor);
    } catch {
      throw new Error('imagem_url inválida');
    }

    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      throw new Error('imagem_url: apenas URLs http(s) são permitidas');
    }

    return valor;
  }

  // criar trilha com módulos e conteúdos (admin)
  static async criar(data) {

    const trilha = await Trilha.create({
      titulo: data.titulo,
      tema: data.tema || null,
      nivel: data.nivel || null,
      descricao: data.descricao || null,
      horas: data.horas ? Number(data.horas) : null,
      imagem_url: TrilhaService._validarImagemUrl(data.imagem_url),
      ativo: data.ativo !== undefined ? data.ativo : true
    });

    if (Array.isArray(data.modulos)) {
      await TrilhaService._salvarModulos(trilha.id, data.modulos);
    }

    return TrilhaService.getById(trilha.id);

  }

  // salvar módulos + conteúdos de uma trilha
  static async _salvarModulos(trilha_id, modulos) {

    for (const [i, mod] of modulos.entries()) {
      const modulo = await Modulo.create({
        trilha_id,
        titulo: mod.titulo,
        descricao: mod.descricao || null,
        ordem: mod.ordem !== undefined ? mod.ordem : i
      });

      if (Array.isArray(mod.conteudos)) {
        const registros = mod.conteudos.map((c, j) => ({
          modulo_id: modulo.id,
          titulo: c.titulo,
          tipo: c.tipo,
          url: c.url || null,
          corpo_md: c.corpo_md || null,
          ordem: c.ordem !== undefined ? c.ordem : j
        }));
        if (registros.length) await Conteudo.bulkCreate(registros);
      }
    }

  }

  // listar TODAS as trilhas (admin — inclui inativas)
  static async getTodas() {

    return await Trilha.findAll({ order: [['titulo', 'ASC']] });

  }

  // listar trilhas ativas (área pública)
  static async getAtivas() {

    return await Trilha.findAll({
      where: { ativo: true },
      order: [['titulo', 'ASC']]
    });

  }

  // detalhe da trilha com módulos → conteúdos (área pública)
  static async getById(id) {

    const trilha = await Trilha.findByPk(id, {
      include: [
        {
          model: Modulo,
          as: 'modulos',
          include: [
            { model: Conteudo, as: 'conteudos' }
          ]
        }
      ],
      order: [
        [{ model: Modulo, as: 'modulos' }, 'ordem', 'ASC'],
        [{ model: Modulo, as: 'modulos' }, { model: Conteudo, as: 'conteudos' }, 'ordem', 'ASC']
      ]
    });

    if (!trilha) throw new Error('Trilha não encontrada');

    return trilha;

  }

  // atualizar trilha; se vier "modulos", substitui todos os módulos e conteúdos
  static async atualizar(id, data) {

    const trilha = await Trilha.findByPk(id);
    if (!trilha) throw new Error('Trilha não encontrada');

    const campos = ['titulo', 'tema', 'nivel', 'descricao', 'horas', 'imagem_url', 'ativo'];
    const update = {};
    for (const c of campos) {
      if (data[c] !== undefined) update[c] = data[c];
    }
    if (data.imagem_url !== undefined) {
      update.imagem_url = TrilhaService._validarImagemUrl(data.imagem_url);
    }
    await trilha.update(update);

    if (Array.isArray(data.modulos)) {
      const modulosAntigos = await Modulo.findAll({ where: { trilha_id: id } });
      const idsModulos = modulosAntigos.map((m) => m.id);

      if (idsModulos.length) {
        const conteudosAntigos = await Conteudo.findAll({ where: { modulo_id: { [Op.in]: idsModulos } } });
        const idsConteudos = conteudosAntigos.map((c) => c.id);

        // apaga progresso antes de apagar conteúdos (FK constraint)
        if (idsConteudos.length) {
          await ProgressoConteudo.destroy({ where: { conteudo_id: { [Op.in]: idsConteudos } } });
          await Conteudo.destroy({ where: { id: { [Op.in]: idsConteudos } } });
        }

        await Modulo.destroy({ where: { trilha_id: id } });
      }

      await TrilhaService._salvarModulos(id, data.modulos);
    }

    return TrilhaService.getById(id);

  }

  // excluir trilha, módulos, conteúdos e progresso em cascata
  static async deletar(id) {

    const trilha = await Trilha.findByPk(id);
    if (!trilha) throw new Error('Trilha não encontrada');

    const modulos = await Modulo.findAll({ where: { trilha_id: id } });
    const idsModulos = modulos.map((m) => m.id);

    if (idsModulos.length) {
      const conteudos = await Conteudo.findAll({ where: { modulo_id: { [Op.in]: idsModulos } } });
      const idsConteudos = conteudos.map((c) => c.id);
      if (idsConteudos.length) {
        await ProgressoConteudo.destroy({ where: { conteudo_id: { [Op.in]: idsConteudos } } });
      }
      await Conteudo.destroy({ where: { modulo_id: { [Op.in]: idsModulos } } });
    }

    await Modulo.destroy({ where: { trilha_id: id } });
    await ProgressoTrilha.destroy({ where: { trilha_id: id } });
    await trilha.destroy();

  }

  // ─── ALUNO ───────────────────────────────────────────────────────────────

  // progresso do aluno em todas as trilhas + ids de conteúdos assistidos
  static async getProgressoAluno(aluno_id) {

    const progressos = await ProgressoTrilha.findAll({
      where: { aluno_id },
      include: [{ model: Trilha, as: 'trilha' }]
    });

    // para cada trilha, busca quais conteúdos o aluno já assistiu
    const resultado = await Promise.all(
      progressos.map(async (p) => {
        const pcs = await ProgressoConteudo.findAll({
          where: { aluno_id, assistido: true },
          include: [{
            model: Conteudo,
            as: 'conteudo',
            required: true,
            include: [{
              model: Modulo,
              as: 'modulo',
              where: { trilha_id: p.trilha_id },
              required: true
            }]
          }]
        });

        return {
          ...p.toJSON(),
          conteudos_assistidos: pcs.map((pc) => pc.conteudo_id)
        };
      })
    );

    return resultado;

  }

  // inscrever aluno na trilha (idempotente)
  static async atualizarProgresso(aluno_id, trilha_id) {

    const [progresso] = await ProgressoTrilha.findOrCreate({
      where: { aluno_id, trilha_id },
      defaults: { aluno_id, trilha_id, percentual: 0, concluida: false }
    });

    return progresso;

  }

  // marcar/desmarcar um conteúdo como assistido e recalcular o percentual da trilha
  static async marcarConteudo(aluno_id, conteudo_id, assistido) {

    const conteudo = await Conteudo.findByPk(conteudo_id, {
      include: [{ model: Modulo, as: 'modulo' }]
    });

    if (!conteudo) throw new Error('Conteúdo não encontrado');

    const trilha_id = conteudo.modulo.trilha_id;

    // upsert do progresso de conteúdo
    const [pc] = await ProgressoConteudo.findOrCreate({
      where: { aluno_id, conteudo_id },
      defaults: { aluno_id, conteudo_id, assistido: false }
    });

    await pc.update({
      assistido,
      assistido_em: assistido ? new Date() : null
    });

    // recalcular percentual: conteúdos assistidos / total da trilha
    const modulos = await Modulo.findAll({
      where: { trilha_id },
      include: [{ model: Conteudo, as: 'conteudos', attributes: ['id'] }]
    });

    const todosIds = modulos.flatMap((m) => m.conteudos.map((c) => c.id));
    const total = todosIds.length;

    const assistidos = total
      ? await ProgressoConteudo.count({
          where: { aluno_id, conteudo_id: { [Op.in]: todosIds }, assistido: true }
        })
      : 0;

    const percentual = total > 0 ? Math.round((assistidos / total) * 100) : 0;
    const concluida = total > 0 && assistidos === total;

    const [progresso] = await ProgressoTrilha.findOrCreate({
      where: { aluno_id, trilha_id },
      defaults: { aluno_id, trilha_id, percentual: 0, concluida: false }
    });

    await progresso.update({ percentual, concluida });

    return { percentual, concluida, assistido };

  }

}

module.exports = TrilhaService;
