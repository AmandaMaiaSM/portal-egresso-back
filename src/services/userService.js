/***Regras de negócio do usuário***/

const { Op } = require('sequelize');

const User = require('../models/User');
const Curso = require('../models/Curso');
const Habilidade = require('../models/Habilidade');
const PreRegistroAluno = require('../models/PreRegistroAluno');
const Emprego = require('../models/Emprego');

const { envelope } = require('../utils/paginacao');

const {
  hashPassword,
  comparePassword,
  encryptData,
  decryptData,
  hashData,
  gerarSenhaAleatoria
} = require('../utils/crypto');

const { enviarEmail, templateCredenciais } = require('../utils/email');

const VerificacaoService = require('./verificacaoService');

// campos que nunca devem ser retornados ao cliente
const CAMPOS_SENSIVEIS = [
  'senha',
  'cpf',
  'cpf_hash',
  'cnpj',
  'cnpj_hash',
  'telefone',
  'endereco'
];

class UserService {

  static async createUser(data) {

    // =============================
    // VALIDAR TIPO
    // =============================

    const tiposValidos = [
      'aluno',
      'empresa',
      'admin'
    ];

    if (!tiposValidos.includes(data.tipo)) {
      throw new Error('Tipo inválido');
    }

    // =============================
    // SENHA
    // =============================

    // quando cadastrado pelo admin sem senha (empresa ou aluno),
    // gera uma senha inicial para ser repassada
    let senhaInicial = null;

    if (!data.senha && (data.tipo === 'empresa' || data.tipo === 'aluno')) {
      senhaInicial = gerarSenhaAleatoria(6);
    }

    const senhaPlana = data.senha || senhaInicial;

    if (!senhaPlana) {
      throw new Error('Senha obrigatória');
    }

    const senhaHash = await hashPassword(senhaPlana);

    // Somente o aluno que se auto-cadastra (envia a própria senha) precisa
    // confirmar o e-mail. Contas criadas pelo admin (empresa, ou aluno sem
    // senha → senhaInicial) já nascem verificadas para não travar o login.
    const autoCadastroAluno = data.tipo === 'aluno' && !!data.senha;
    const emailVerificado = !autoCadastroAluno;

    // variáveis auxiliares
    let cpfHash = null;
    let cnpjHash = null;

    // =============================
    // ALUNO
    // =============================

    if (data.tipo === 'aluno') {

      if (!data.cpf) {
        throw new Error('CPF obrigatório');
      }

      if (data.cnpj) {
        throw new Error('Aluno não pode possuir CNPJ');
      }

      // só texto: no MySQL, comparar coluna de texto com número/lista converte
      // os dois lados e pode casar com registros que não deveria
      if (typeof data.cpf !== 'string' || data.cpf.length !== 11) {
        throw new Error('CPF inválido');
      }

      const preRegistro = await PreRegistroAluno.findOne({ where: { cpf: data.cpf } });
      if (!preRegistro) {
        throw new Error('CPF não autorizado para cadastro');
      }

      cpfHash = hashData(data.cpf);

      const cpfExiste = await User.findOne({
        where: {
          cpf_hash: cpfHash
        }
      });

      if (cpfExiste) {
        throw new Error('CPF já cadastrado');
      }
    }

    // =============================
    // EMPRESA
    // =============================

    if (data.tipo === 'empresa') {

      if (!data.cnpj) {
        throw new Error('CNPJ obrigatório');
      }

      if (data.cpf) {
        throw new Error('Empresa não pode possuir CPF');
      }

      if (typeof data.cnpj !== 'string' || data.cnpj.length !== 14) {
        throw new Error('CNPJ inválido');
      }

      cnpjHash = hashData(data.cnpj);

      const cnpjExiste = await User.findOne({
        where: {
          cnpj_hash: cnpjHash
        }
      });

      if (cnpjExiste) {
        throw new Error('CNPJ já cadastrado');
      }
    }

    // =============================
    // E-MAIL
    // =============================

    if (!data.email) {
      throw new Error('E-mail obrigatório');
    }

    if (typeof data.email !== 'string') {
      throw new Error('E-mail inválido');
    }

    // pré-checagem amigável (espelha a constraint única do banco; no MySQL a
    // comparação ignora maiúsculas/minúsculas, assim como o índice único)
    const emailExiste = await User.findOne({ where: { email: data.email } });
    if (emailExiste) {
      throw new Error('E-mail já cadastrado');
    }

    // =============================
    // CRIAR USUÁRIO
    // =============================

    const user = await User.create({

      nome: data.nome,

      email: data.email,

      senha: senhaHash,

      tipo: data.tipo,

      curso_id: data.tipo === 'aluno' && data.curso_id ? Number(data.curso_id) : null,

      curso: data.tipo === 'aluno'
        ? (data.curso ?? null)
        : null,

      cpf: data.cpf
        ? encryptData(data.cpf)
        : null,

      cpf_hash: cpfHash,

      cnpj: data.cnpj
        ? encryptData(data.cnpj)
        : null,

      cnpj_hash: cnpjHash,

      telefone: encryptData(data.telefone || ''),

      endereco: encryptData(data.endereco || ''),

      email_verificado: emailVerificado
    });

    // marca o pré-registro do aluno como ativo
    if (data.tipo === 'aluno') {
      await PreRegistroAluno.update({ ativo: true }, { where: { cpf: data.cpf } });
    }

    // dispara o código de confirmação de e-mail no auto-cadastro do aluno.
    // best-effort: uma falha de envio não impede a criação da conta (o front
    // oferece "reenviar código"); a conta já fica bloqueada no login até
    // confirmar.
    if (autoCadastroAluno) {
      try {
        await VerificacaoService.solicitar({
          email: user.email,
          finalidade: 'cadastro',
          user_id: user.id
        });
      } catch (e) {
        console.warn('[email] falha ao enviar código de cadastro:', e.message);
      }
    }

    // retorna o usuário (sem dados sensíveis) e, quando gerada,
    // a senha inicial para o admin repassar à empresa
    return {
      user: UserService.dadosPublicos(user),
      senhaInicial,
      email_verificado: emailVerificado
    };
  }

  // remove campos sensíveis antes de devolver ao cliente
  static dadosPublicos(user) {

    const dados = user.toJSON();

    CAMPOS_SENSIVEIS.forEach((campo) => {
      delete dados[campo];
    });

    return dados;

  }

  // listar usuários, com filtros opcionais por tipo e ativo
  // opcoes (page/limit) opcional: quando ausente, retorna o array completo
  static async getAllUsers(filtros = {}, opcoes = null) {

    const where = {};

    if (filtros.tipo) {
      where.tipo = filtros.tipo;
    }

    if (filtros.ativo !== undefined) {
      where.ativo = filtros.ativo === 'true';
    }

    // busca textual por nome, e-mail e curso. Com a collation
    // utf8mb4_unicode_ci, o LIKE já ignora maiúsculas/minúsculas e acentos
    // (o ILIKE do Postgres só ignorava maiúsculas)
    if (filtros.nome) {
      where.nome = { [Op.like]: `%${filtros.nome}%` };
    }

    if (filtros.email) {
      where.email = { [Op.like]: `%${filtros.email}%` };
    }

    if (filtros.curso) {
      where.curso = { [Op.like]: `%${filtros.curso}%` };
    }

    const consulta = {
      where,
      attributes: { exclude: CAMPOS_SENSIVEIS },
      order: [['nome', 'ASC']]
    };

    if (!opcoes) {
      return await User.findAll(consulta);
    }

    const { count, rows } = await User.findAndCountAll({
      ...consulta,
      limit: opcoes.limit,
      offset: opcoes.offset
    });

    return envelope(rows, count, opcoes);

  }

  // buscar um usuário por ID (sem dados sensíveis)
  static async getById(id) {

    const user = await User.findByPk(id, {
      attributes: {
        exclude: CAMPOS_SENSIVEIS
      }
    });

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    return user;

  }

  // atualizar perfil
  static async updateUser(id, data) {

    const user = await User.findByPk(id);

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    // conta de admin não pode ser desativada: como conta desativada não
    // entra no portal, isso poderia trancar a administração do lado de fora
    if (
      user.tipo === 'admin' &&
      data.ativo !== undefined &&
      data.ativo !== true &&
      data.ativo !== 'true'
    ) {
      throw new Error('Não é possível desativar uma conta de administrador');
    }

    // monta apenas os campos permitidos que vieram na requisição
    const camposPermitidos = [
      'nome',
      'email',
      'bio',
      'avatar_url',
      'ano_formatura',
      'linkedin',
      'portfolio',
      'curso',
      'curso_id',
      'ativo',
      'habilidades'
    ];

    const atualizacao = {};

    camposPermitidos.forEach((campo) => {
      if (data[campo] !== undefined) {
        atualizacao[campo] = data[campo];
      }
    });

    // quando curso_id é fornecido, sincroniza o campo texto curso
    if (data.curso_id !== undefined) {
      if (data.curso_id === null) {
        atualizacao.curso_id = null;
        atualizacao.curso = null;
      } else {
        const cursoEncontrado = await Curso.findByPk(data.curso_id);
        if (!cursoEncontrado) throw new Error('Curso não encontrado');
        atualizacao.curso_id = Number(data.curso_id);
        atualizacao.curso = cursoEncontrado.nome;
      }
    }

    // dados sensíveis precisam ser criptografados
    if (data.telefone !== undefined) {
      atualizacao.telefone = encryptData(data.telefone);
    }

    if (data.endereco !== undefined) {
      atualizacao.endereco = encryptData(data.endereco);
    }

    // troca de senha (marca que não é mais primeiro acesso)
    if (data.senha) {
      atualizacao.senha = await hashPassword(data.senha);
      atualizacao.primeiro_acesso = false;
    }

    await user.update(atualizacao);

    // sincroniza as habilidades relacionais (N:N) quando enviadas
    if (data.habilidades !== undefined) {
      await UserService.sincronizarHabilidades(user, data.habilidades);
    }

    return UserService.dadosPublicos(user);

  }

  // sincroniza as habilidades relacionais do aluno a partir de uma
  // lista de nomes (mantém o campo JSON como cache de exibição)
  static async sincronizarHabilidades(user, habilidadesRaw) {

    // aceita array ou JSON string com a lista de nomes
    let nomes = habilidadesRaw;
    if (typeof nomes === 'string') {
      try { nomes = JSON.parse(nomes); } catch { nomes = []; }
    }
    if (!Array.isArray(nomes)) nomes = [];

    const normalizar = (t) =>
      String(t || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

    const alvos = nomes.map(normalizar).filter(Boolean);

    // vincula apenas habilidades já cadastradas (admin gerencia o catálogo)
    const catalogo = await Habilidade.findAll();
    const ids = catalogo
      .filter((h) => alvos.includes(normalizar(h.nome)))
      .map((h) => h.id);

    await user.setHabilidadesRel(ids);

  }

  // buscar talentos (alunos) por habilidade — usado por empresa/admin
  // filtro opcional por habilidade_id; sem filtro, retorna alunos com habilidades
  static async getTalentos(habilidade_id) {

    const filtroHabilidade = {
      model: Habilidade,
      as: 'habilidadesRel',
      attributes: ['id', 'nome'],
      through: { attributes: [] },
      // required:true => só alunos que possuem a habilidade (inner join)
      required: true,
      ...(habilidade_id ? { where: { id: Number(habilidade_id) } } : {})
    };

    return await User.findAll({
      where: { tipo: 'aluno', ativo: true },
      attributes: ['id', 'nome', 'email', 'curso', 'avatar_url', 'linkedin', 'portfolio'],
      include: [filtroHabilidade]
    });

  }

  // listar empresas parceiras ativas (endpoint público, sem auth)
  static async getParceiras() {

    return await User.findAll({
      where: { tipo: 'empresa', ativo: true },
      attributes: ['id', 'nome', 'bio', 'avatar_url']
    });

  }

  // estatísticas públicas exibidas na home (sem auth)
  static async getEstatisticasParceiras() {

    const [
      total_parceiras,
      total_alunos,
      total_contratacoes
    ] = await Promise.all([
      User.count({ where: { tipo: 'empresa', ativo: true } }),
      User.count({ where: { tipo: 'aluno' } }),
      Emprego.count()
    ]);

    // alunos distintos que já foram contratados ao menos uma vez
    const alunos_contratados = await Emprego.count({
      distinct: true,
      col: 'aluno_id'
    });

    const empregabilidade = total_alunos > 0
      ? Math.round((alunos_contratados / total_alunos) * 100)
      : 0;

    return {
      // "conexões" = parcerias ativas + contratações realizadas
      conexoes: total_parceiras + total_contratacoes,
      contratados: alunos_contratados,
      empregabilidade
    };

  }

  // definir a senha no primeiro acesso (sem código) — só quando primeiro_acesso=true.
  // trocas de senha após o primeiro acesso continuam exigindo o fluxo com código
  // (/auth/*-troca-senha).
  static async definirSenhaPrimeiroAcesso(userId, novaSenha) {

    if (!novaSenha || String(novaSenha).length < 6) {
      throw new Error('A senha deve ter pelo menos 6 caracteres');
    }

    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    if (!user.primeiro_acesso) {
      throw new Error('A senha inicial já foi definida');
    }

    await user.update({
      senha: await hashPassword(novaSenha),
      primeiro_acesso: false
    });

    return UserService.dadosPublicos(user);

  }

  // resetar senha (admin) — gera nova senha temporária e marca primeiro_acesso
  static async resetarSenhaEmpresa(id) {

    const user = await User.findByPk(id);

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    if (user.tipo === 'admin') {
      throw new Error('Não é possível resetar a senha de um administrador');
    }

    const novaSenha = gerarSenhaAleatoria(6);

    await user.update({
      senha: await hashPassword(novaSenha),
      primeiro_acesso: true
    });

    return { email: user.email, senha: novaSenha };

  }

  // enviar as credenciais (e-mail + senha temporária) para a empresa por e-mail.
  // recebe a senha em texto (recém-gerada e ainda exibida no modal do admin) e
  // só envia se ela conferir com o hash salvo — garante que é a senha atual e
  // válida, e o destinatário é sempre o e-mail cadastrado (nunca um arbitrário).
  static async enviarCredenciaisEmpresa(id, senhaPlana) {

    const user = await User.findByPk(id);

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    if (user.tipo === 'admin') {
      throw new Error('Ação não permitida para administradores');
    }

    if (!senhaPlana) {
      throw new Error('Senha não informada');
    }

    const confere = await comparePassword(senhaPlana, user.senha);

    if (!confere) {
      throw new Error('As credenciais mudaram. Gere uma nova senha antes de enviar.');
    }

    await enviarEmail({
      para: user.email,
      assunto: 'Suas credenciais de acesso - Portal Egresso IEMA',
      html: templateCredenciais({
        nome: user.nome,
        email: user.email,
        senha: senhaPlana,
        loginUrl: process.env.FRONTEND_URL
      })
    });

    return { email: user.email };

  }

  // excluir usuário (admin)
  static async deleteUser(id) {

    const user = await User.findByPk(id);

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    // se for aluno, marca o pré-registro como inativo
    if (user.tipo === 'aluno' && user.cpf) {
      const cpfPlano = decryptData(user.cpf);
      await PreRegistroAluno.update({ ativo: false }, { where: { cpf: cpfPlano } });
    }

    await user.destroy();

  }

}

module.exports = UserService;
