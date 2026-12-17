/**Regras de negócio da candidatura**/

const sequelize = require('../config/database');
const Candidatura = require('../models/Candidatura');
const Vaga = require('../models/Vaga');
const User = require('../models/User');
const Emprego = require('../models/Emprego');
const Habilidade = require('../models/Habilidade');
const VagaService = require('./vagaService');
const NotificacaoService = require('./notificacaoService');

const { envelope } = require('../utils/paginacao');
const {
  etapaValida,
  ETAPA_CONTRATADO,
  ETAPA_REPROVADO,
  ETAPAS
} = require('../constants/pipeline');

// pesos do match score (curso + habilidades)
const PESO_CURSO = 50;
const PESO_SKILLS = 50;

// calcula a compatibilidade (0–100) entre um aluno e uma vaga
function calcularMatch(aluno, vaga) {
  const cursoOk = VagaService.cursosCompativeis(aluno, vaga);

  const skillsVaga = (vaga.habilidadesRel || []).map((h) => h.id);

  // vaga sem habilidades: pontua só pelo curso
  if (skillsVaga.length === 0) {
    return cursoOk ? 100 : 0;
  }

  const skillsAluno = (aluno.habilidadesRel || []).map((h) => h.id);
  const comuns = skillsVaga.filter((id) => skillsAluno.includes(id)).length;

  const base = cursoOk ? PESO_CURSO : 0;
  return base + Math.round(PESO_SKILLS * (comuns / skillsVaga.length));
}

class CandidaturaService {

  // criar candidatura (aluno se candidata a uma vaga)
  // toda a verificação + incremento do contador roda em transação,
  // com lock na linha da vaga para evitar condição de corrida (B2/P4)
  static async criar(aluno_id, vaga_id) {

    const aluno = await User.findByPk(aluno_id);

    if (!aluno) {
      throw new Error('Aluno não encontrado');
    }

    try {

      const candidatura = await sequelize.transaction(async (t) => {

        const vaga = await Vaga.findByPk(vaga_id, {
          transaction: t,
          lock: t.LOCK.UPDATE
        });

        if (!vaga) {
          throw new Error('Vaga não encontrada');
        }

        if (vaga.status !== 'ativa') {
          throw new Error('Esta vaga não está mais aberta');
        }

        // vaga de empresa desativada não recebe candidaturas
        const empresa = await User.findByPk(vaga.empresa_id, {
          attributes: ['id', 'ativo'],
          transaction: t
        });

        if (!empresa || empresa.ativo === false) {
          throw new Error('Esta vaga não está mais aberta');
        }

        if (!VagaService.cursosCompativeis(aluno, vaga)) {
          throw new Error('Aluno não pertence ao curso da vaga');
        }

        if (vaga.candidaturas_atuais >= vaga.limite_candidaturas) {
          throw new Error('Limite de candidaturas atingido');
        }

        const jaExiste = await Candidatura.findOne({
          where: { aluno_id, vaga_id },
          transaction: t
        });

        if (jaExiste) {
          throw new Error('Você já se candidatou a esta vaga');
        }

        // etapa inicial vem do default do modelo ('inscrito')
        const candidatura = await Candidatura.create(
          { aluno_id, vaga_id },
          { transaction: t }
        );

        vaga.candidaturas_atuais += 1;
        await vaga.save({ transaction: t });

        return candidatura;

      });

      // notifica a empresa dona da vaga (best-effort, fora da transação)
      const vaga = await Vaga.findByPk(vaga_id, { attributes: ['empresa_id', 'titulo'] });
      if (vaga) {
        await NotificacaoService.criar({
          usuario_id: vaga.empresa_id,
          tipo: 'candidatura',
          titulo: 'Novo candidato',
          texto: `${aluno.nome} se candidatou à vaga "${vaga.titulo}".`,
          link: '/painel-empresa/candidatos'
        });
      }

      return candidatura;

    } catch (error) {

      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new Error('Você já se candidatou a esta vaga');
      }

      throw error;

    }

  }

  // listar todas as candidaturas (admin)
  static async getTodas(opcoes = null, filtros = {}) {

    const where = {};
    if (filtros.etapa) where.etapa = filtros.etapa;

    const consulta = {
      where,
      order: [['id', 'DESC']],
      include: [
        { model: User, as: 'aluno', attributes: ['id', 'nome', 'email', 'curso'] },
        {
          model: Vaga,
          as: 'vaga',
          include: [{ model: User, as: 'empresa', attributes: ['id', 'nome'] }]
        }
      ]
    };

    if (!opcoes) {
      return await Candidatura.findAll(consulta);
    }

    const { count, rows } = await Candidatura.findAndCountAll({
      ...consulta,
      limit: opcoes.limit,
      offset: opcoes.offset,
      distinct: true
    });

    return envelope(rows, count, opcoes);

  }

  // candidaturas do aluno logado (com a vaga, suas etapas e a empresa)
  static async getMinhas(aluno_id) {

    return await Candidatura.findAll({
      where: { aluno_id },
      order: [['id', 'DESC']],
      include: [
        {
          model: Vaga,
          as: 'vaga',
          include: [
            { model: User, as: 'empresa', attributes: ['id', 'nome'] }
          ]
        }
      ]
    });

  }

  // candidatos de uma vaga (empresa dona ou admin) — com match score
  static async getPorVaga(vaga_id, user) {

    const vaga = await Vaga.findByPk(vaga_id, {
      include: [
        { model: Habilidade, as: 'habilidadesRel', attributes: ['id'], through: { attributes: [] } }
      ]
    });

    if (!vaga) {
      throw new Error('Vaga não encontrada');
    }

    const ehDono = vaga.empresa_id === user.id;
    const ehAdmin = user.tipo === 'admin';

    if (!ehDono && !ehAdmin) {
      throw new Error('Sem permissão para ver os candidatos desta vaga');
    }

    const candidatos = await Candidatura.findAll({
      where: { vaga_id },
      include: [
        {
          model: User,
          as: 'aluno',
          attributes: [
            'id', 'nome', 'email', 'curso', 'curso_id', 'avatar_url',
            'bio', 'habilidades', 'linkedin', 'portfolio', 'ano_formatura'
          ],
          include: [
            { model: Habilidade, as: 'habilidadesRel', attributes: ['id', 'nome'], through: { attributes: [] } }
          ]
        }
      ]
    });

    // anexa o match score e ordena do mais compatível para o menos
    return candidatos
      .map((c) => ({
        ...c.toJSON(),
        matchScore: c.aluno ? calcularMatch(c.aluno, vaga) : 0
      }))
      .sort((a, b) => b.matchScore - a.matchScore);

  }

  // mover a candidatura para uma etapa do funil da vaga
  // (empresa dona ou admin). Em "contratado" gera Emprego; "reprovado" exige motivo.
  static async moverEtapa(id, etapa, user, motivo) {

    const candidatura = await Candidatura.findByPk(id);

    if (!candidatura) {
      throw new Error('Candidatura não encontrada');
    }

    const vaga = await Vaga.findByPk(candidatura.vaga_id);

    const ehDono = vaga && vaga.empresa_id === user.id;
    const ehAdmin = user.tipo === 'admin';

    if (!ehDono && !ehAdmin) {
      throw new Error('Sem permissão para alterar esta candidatura');
    }

    if (!etapaValida(vaga.etapas, etapa)) {
      throw new Error('Etapa inválida para esta vaga');
    }

    if (etapa === ETAPA_REPROVADO && !motivo) {
      throw new Error('Informe o motivo da reprovação');
    }

    await sequelize.transaction(async (t) => {

      candidatura.etapa = etapa;
      candidatura.motivo_reprovacao = etapa === ETAPA_REPROVADO ? motivo : null;
      await candidatura.save({ transaction: t });

      // registra contratação ao chegar em "contratado" (uma única vez)
      if (etapa === ETAPA_CONTRATADO && vaga) {
        const jaContratado = await Emprego.findOne({
          where: { aluno_id: candidatura.aluno_id, vaga_id: candidatura.vaga_id },
          transaction: t
        });

        if (!jaContratado) {
          await Emprego.create({
            aluno_id: candidatura.aluno_id,
            empresa_id: vaga.empresa_id,
            vaga_id: candidatura.vaga_id,
            data_contratacao: new Date()
          }, { transaction: t });
        }
      }

    });

    // notifica o aluno sobre a mudança de etapa (best-effort)
    const rotulo = (ETAPAS[etapa] && ETAPAS[etapa].rotulo) || etapa;
    await NotificacaoService.criar({
      usuario_id: candidatura.aluno_id,
      tipo: 'etapa',
      titulo: 'Atualização da sua candidatura',
      texto: etapa === ETAPA_REPROVADO
        ? `Sua candidatura para "${vaga.titulo}" não avançou. Motivo: ${motivo}`
        : `Você avançou para "${rotulo}" na vaga "${vaga.titulo}".`,
      link: '/painel-aluno/minhas-candidaturas'
    });

    return candidatura;

  }

  // empresa agenda a entrevista (data/hora + local/link) e notifica o aluno
  static async agendarEntrevista(id, dados, user) {

    const candidatura = await Candidatura.findByPk(id);
    if (!candidatura) {
      throw new Error('Candidatura não encontrada');
    }

    const vaga = await Vaga.findByPk(candidatura.vaga_id);
    const ehDono = vaga && vaga.empresa_id === user.id;
    const ehAdmin = user.tipo === 'admin';
    if (!ehDono && !ehAdmin) {
      throw new Error('Sem permissão para agendar esta entrevista');
    }

    await candidatura.update({
      entrevista_data: dados.entrevista_data || null,
      entrevista_local: dados.entrevista_local || null,
      entrevista_link: dados.entrevista_link || null,
      entrevista_confirmada: null
    });

    const quando = dados.entrevista_data
      ? new Date(dados.entrevista_data).toLocaleString('pt-BR')
      : 'data a definir';

    await NotificacaoService.criar({
      usuario_id: candidatura.aluno_id,
      tipo: 'entrevista',
      titulo: 'Convite para entrevista',
      texto: `Entrevista para "${vaga.titulo}" em ${quando}. Confirme sua presença.`,
      link: '/painel-aluno/minhas-candidaturas'
    });

    return candidatura;

  }

  // aluno confirma ou recusa a entrevista e notifica a empresa
  static async confirmarEntrevista(id, confirmada, user) {

    const candidatura = await Candidatura.findByPk(id);
    if (!candidatura) {
      throw new Error('Candidatura não encontrada');
    }

    if (candidatura.aluno_id !== user.id) {
      throw new Error('Sem permissão para responder esta entrevista');
    }

    await candidatura.update({ entrevista_confirmada: !!confirmada });

    const vaga = await Vaga.findByPk(candidatura.vaga_id, { attributes: ['empresa_id', 'titulo'] });
    if (vaga) {
      await NotificacaoService.criar({
        usuario_id: vaga.empresa_id,
        tipo: 'entrevista',
        titulo: confirmada ? 'Entrevista confirmada' : 'Entrevista recusada',
        texto: `O candidato ${confirmada ? 'confirmou' : 'recusou'} a entrevista para "${vaga.titulo}".`,
        link: '/painel-empresa/candidatos'
      });
    }

    return candidatura;

  }

  // mover várias candidaturas de uma vez (ações em massa)
  static async moverLote(ids, etapa, user, motivo) {
    const lista = Array.isArray(ids) ? ids : [];
    const movidas = [];

    for (const id of lista) {
      try {
        movidas.push(await CandidaturaService.moverEtapa(id, etapa, user, motivo));
      } catch {
        // ignora itens individuais que falharem (ex.: sem permissão)
      }
    }

    return movidas;
  }

  // cancelar candidatura (o próprio aluno ou admin)
  static async cancelar(id, user) {

    const candidatura = await Candidatura.findByPk(id);

    if (!candidatura) {
      throw new Error('Candidatura não encontrada');
    }

    const ehDono = candidatura.aluno_id === user.id;
    const ehAdmin = user.tipo === 'admin';

    if (!ehDono && !ehAdmin) {
      throw new Error('Sem permissão para cancelar esta candidatura');
    }

    await sequelize.transaction(async (t) => {

      const vaga = await Vaga.findByPk(candidatura.vaga_id, {
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      if (vaga && vaga.candidaturas_atuais > 0) {
        vaga.candidaturas_atuais -= 1;
        await vaga.save({ transaction: t });
      }

      await candidatura.destroy({ transaction: t });

    });

  }

}

module.exports = CandidaturaService;
