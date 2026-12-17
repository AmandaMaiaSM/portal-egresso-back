/**Regras de negócio das vagas**/

const { Op } = require('sequelize');

const Vaga = require('../models/Vaga');
const User = require('../models/User');
const Curso = require('../models/Curso');
const Habilidade = require('../models/Habilidade');

const { envelope } = require('../utils/paginacao');
const { ETAPAS_PADRAO, normalizarEtapas } = require('../constants/pipeline');

// campos de detalhamento da vaga aceitos do cliente
const CAMPOS_DETALHE = [
  'titulo', 'descricao', 'setor', 'requisitos', 'beneficios',
  'modalidade', 'salario_min', 'salario_max', 'salario_combinar',
  'carga_horaria', 'vagas_quantidade', 'data_inicio', 'data_fim',
  'limite_candidaturas', 'status'
];

// monta o objeto de colunas a partir do payload (só campos presentes)
function montarCampos(data) {
  const campos = {};
  CAMPOS_DETALHE.forEach((c) => {
    if (data[c] !== undefined) campos[c] = data[c];
  });
  return campos;
}

// vincula as habilidades requeridas (array de ids) à vaga
async function sincronizarHabilidades(vaga, habilidades) {
  if (habilidades === undefined) return;
  const ids = Array.isArray(habilidades)
    ? habilidades.map(Number).filter((n) => Number.isInteger(n))
    : [];
  await vaga.setHabilidadesRel(ids);
}

// normaliza texto de curso para comparação (sem acento, minúsculo)
function normalizarCurso(texto) {
  return String(texto || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

// resolve curso_id + nome a partir do que veio na requisição
// aceita curso_id direto ou o nome do curso (texto)
async function resolverCurso(data) {
  // prioridade para o curso_id explícito
  if (data.curso_id) {
    const curso = await Curso.findByPk(data.curso_id);
    if (curso) {
      return { curso_id: curso.id, curso: curso.nome };
    }
  }

  // senão, tenta achar pelo nome (texto)
  if (data.curso) {
    const cursos = await Curso.findAll();
    const alvo = normalizarCurso(data.curso);
    const achado = cursos.find((c) => normalizarCurso(c.nome) === alvo);
    if (achado) {
      return { curso_id: achado.id, curso: achado.nome };
    }
    // curso não cadastrado: mantém só o texto
    return { curso_id: null, curso: data.curso };
  }

  return { curso_id: null, curso: null };
}

class VagaService {

  // criar vaga
  static async createVaga(data, empresa_id) {

    const { curso_id, curso } = await resolverCurso(data);

    const vaga = await Vaga.create({
      ...montarCampos(data),
      curso,
      curso_id,
      // funil configurável: usa o enviado (normalizado) ou o padrão
      etapas: normalizarEtapas(data.etapas) || ETAPAS_PADRAO,
      empresa_id
    });

    await sincronizarHabilidades(vaga, data.habilidades);

    return VagaService.getById(vaga.id);

  }

  // listar vagas conforme o tipo de usuário
  // - empresa: apenas as próprias vagas
  // - admin/aluno: todas as vagas
  // opcoes (page/limit) opcional: quando ausente, retorna o array completo
  // filtros.q: busca textual por título ou curso
  static async getAll(user, opcoes = null, filtros = {}) {

    const where = user.tipo === 'empresa'
      ? { empresa_id: user.id }
      : {};

    // aluno não vê vagas de empresas desativadas (o admin continua vendo todas)
    if (user.tipo === 'aluno') {
      const empresasAtivas = await User.findAll({
        where: { tipo: 'empresa', ativo: true },
        attributes: ['id'],
        raw: true
      });
      where.empresa_id = { [Op.in]: empresasAtivas.map((e) => e.id) };
    }

    if (filtros.q) {
      where[Op.or] = [
        { titulo: { [Op.like]: `%${filtros.q}%` } },
        { curso: { [Op.like]: `%${filtros.q}%` } }
      ];
    }

    if (!opcoes) {
      return await Vaga.findAll({ where, order: [['id', 'DESC']] });
    }

    const { count, rows } = await Vaga.findAndCountAll({
      where,
      order: [['id', 'DESC']],
      limit: opcoes.limit,
      offset: opcoes.offset
    });

    return envelope(rows, count, opcoes);

  }

  // buscar vaga por ID (com empresa e habilidades requeridas)
  static async getById(id) {

    const vaga = await Vaga.findByPk(id, {
      include: [
        { model: User, as: 'empresa', attributes: ['id', 'nome'] },
        {
          model: Habilidade,
          as: 'habilidadesRel',
          attributes: ['id', 'nome'],
          through: { attributes: [] }
        }
      ]
    });

    if (!vaga) {
      throw new Error('Vaga não encontrada');
    }

    return vaga;

  }

  // vagas compatíveis com o curso do aluno (com empresa e habilidades)
  // compara por curso_id (FK); cai para o texto do curso quando faltar a FK
  // filtros: q (título), setor, modalidade
  static async getCompativeis(aluno_id, filtros = {}) {

    const aluno = await User.findByPk(aluno_id);

    if (!aluno) {
      throw new Error('Aluno não encontrado');
    }

    const where = { status: 'ativa' };

    if (filtros.q) {
      where.titulo = { [Op.like]: `%${filtros.q}%` };
    }
    if (filtros.setor) {
      where.setor = { [Op.like]: `%${filtros.setor}%` };
    }
    if (filtros.modalidade) {
      where.modalidade = filtros.modalidade;
    }

    const vagasAtivas = await Vaga.findAll({
      where,
      include: [
        // só vagas de empresas ativas (desativar a empresa não altera o
        // status das vagas: se ela for reativada, as vagas voltam a aparecer)
        {
          model: User,
          as: 'empresa',
          attributes: ['id', 'nome'],
          where: { ativo: true },
          required: true
        },
        {
          model: Habilidade,
          as: 'habilidadesRel',
          attributes: ['id', 'nome'],
          through: { attributes: [] }
        }
      ]
    });

    const cursoAlunoTexto = normalizarCurso(aluno.curso);

    return vagasAtivas.filter((vaga) =>
      VagaService.cursosCompativeis(aluno, vaga, cursoAlunoTexto)
    );

  }

  // regra única de compatibilidade aluno↔vaga (reutilizada na candidatura)
  static cursosCompativeis(aluno, vaga, cursoAlunoTexto) {

    // preferência: comparar pelos ids quando ambos existem
    if (aluno.curso_id && vaga.curso_id) {
      return aluno.curso_id === vaga.curso_id;
    }

    // fallback para dados legados sem curso_id: comparar pelo texto
    const alunoTexto = cursoAlunoTexto !== undefined
      ? cursoAlunoTexto
      : normalizarCurso(aluno.curso);

    return alunoTexto !== '' && alunoTexto === normalizarCurso(vaga.curso);

  }

  // atualizar vaga (somente a empresa dona)
  static async updateVaga(id, data, user) {

    const vaga = await Vaga.findByPk(id);

    if (!vaga) {
      throw new Error('Vaga não encontrada');
    }

    // só a empresa dona pode editar
    if (vaga.empresa_id !== user.id) {
      throw new Error('Você não tem permissão para editar esta vaga');
    }

    const campos = montarCampos(data);

    // quando o curso muda, mantém curso_id e texto sincronizados
    if (data.curso !== undefined || data.curso_id !== undefined) {
      const { curso_id, curso } = await resolverCurso(data);
      campos.curso_id = curso_id;
      campos.curso = curso;
    }

    // funil configurável da vaga
    if (data.etapas !== undefined) {
      campos.etapas = normalizarEtapas(data.etapas) || ETAPAS_PADRAO;
    }

    await vaga.update(campos);

    await sincronizarHabilidades(vaga, data.habilidades);

    return VagaService.getById(vaga.id);

  }

  // excluir vaga (a empresa dona ou um admin)
  static async deleteVaga(id, user) {

    const vaga = await Vaga.findByPk(id);

    if (!vaga) {
      throw new Error('Vaga não encontrada');
    }

    const ehDono = vaga.empresa_id === user.id;
    const ehAdmin = user.tipo === 'admin';

    if (!ehDono && !ehAdmin) {
      throw new Error('Você não tem permissão para excluir esta vaga');
    }

    await vaga.destroy();

  }

}

module.exports = VagaService;
