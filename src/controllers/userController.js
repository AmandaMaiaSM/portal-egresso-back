/**Controller do usuário**/

const UserService = require('../services/userService');
const { opcoesPaginacao } = require('../utils/paginacao');

class UserController {

  // cadastrar usuário
  static async create(req, res) {

    try {

      // a rota de cadastro é pública: não permitir criar admin por aqui
      if (req.body.tipo === 'admin') {
        return res.status(403).json({
          error: 'Não é permitido cadastrar administradores por esta rota'
        });
      }

      const { user, senhaInicial, email_verificado } =
        await UserService.createUser(req.body);

      // quando uma senha inicial é gerada (empresa cadastrada
      // pelo admin), ela é devolvida para ser repassada
      const resposta = {
        message: 'Usuário criado com sucesso',
        user,
        // false = precisa confirmar o e-mail por código (auto-cadastro de aluno)
        email_verificado
      };

      if (senhaInicial) {
        resposta.senha_inicial = senhaInicial;
      }

      res.status(201).json(resposta);

    } catch (error) {

      // constraint única (e-mail/CPF/CNPJ) → mensagem clara em vez do
      // texto genérico "Validation error" do Sequelize
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({
          error: 'E-mail ou documento já cadastrado.'
        });
      }

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar usuários (com filtros opcionais ?tipo= e ?ativo=)
  // - admin: vê todos os tipos
  // - empresa: vê apenas alunos (busca de talentos)
  // - aluno: sem permissão
  static async getAll(req, res) {

    try {

      const filtros = { ...req.query };

      if (req.user.tipo === 'empresa') {
        filtros.tipo = 'aluno';
      } else if (req.user.tipo !== 'admin') {
        return res.status(403).json({
          error: 'Sem permissão para listar usuários'
        });
      }

      const users =
        await UserService.getAllUsers(filtros, opcoesPaginacao(req.query));

      res.json(users);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // dados do usuário logado
  static async getMe(req, res) {

    try {

      const user =
        await UserService.getById(req.user.id);

      res.json(user);

    } catch (error) {

      res.status(404).json({
        error: error.message
      });

    }

  }

  // buscar usuário por ID (admin ou o próprio usuário)
  static async getById(req, res) {

    try {

      const ehProprio =
        Number(req.params.id) === req.user.id;

      if (req.user.tipo !== 'admin' && !ehProprio) {
        return res.status(403).json({
          error: 'Sem permissão para ver este usuário'
        });
      }

      const user =
        await UserService.getById(req.params.id);

      res.json(user);

    } catch (error) {

      res.status(404).json({
        error: error.message
      });

    }

  }

  // atualizar perfil (o próprio usuário ou admin)
  static async update(req, res) {

    try {

      const ehProprio =
        Number(req.params.id) === req.user.id;

      if (req.user.tipo !== 'admin' && !ehProprio) {
        return res.status(403).json({
          error: 'Sem permissão para editar este usuário'
        });
      }

      // troca do próprio e-mail/senha exige confirmação por código
      // (rotas /auth/*-troca-*). Aqui, quando o usuário edita a si mesmo e
      // não é admin, esses campos são ignorados no update direto.
      // "ativo" só o admin altera (senão a conta poderia se reativar sozinha).
      const dados = { ...req.body };
      if (req.user.tipo !== 'admin') {
        delete dados.email;
        delete dados.senha;
        delete dados.ativo;
      }

      const user =
        await UserService.updateUser(
          req.params.id,
          dados
        );

      res.json({
        message: 'Perfil atualizado com sucesso',
        user
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // buscar talentos por habilidade (empresa ou admin)
  static async getTalentos(req, res) {

    try {

      if (req.user.tipo !== 'empresa' && req.user.tipo !== 'admin') {
        return res.status(403).json({
          error: 'Apenas empresas ou administradores podem buscar talentos'
        });
      }

      const talentos =
        await UserService.getTalentos(req.query.habilidade_id);

      res.json(talentos);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // estatísticas públicas das parcerias (home) — PÚBLICO, sem auth
  static async getEstatisticasParceiras(req, res) {

    try {

      const estatisticas =
        await UserService.getEstatisticasParceiras();

      res.json(estatisticas);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // listar empresas parceiras ativas — PÚBLICO, sem auth
  static async getParceiras(req, res) {

    try {

      const parceiras = await UserService.getParceiras();

      res.json(parceiras);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // definir senha no primeiro acesso (o próprio usuário autenticado, sem código)
  static async definirPrimeiroAcesso(req, res) {

    try {

      const user =
        await UserService.definirSenhaPrimeiroAcesso(
          req.user.id,
          req.body.senha
        );

      res.json({
        message: 'Senha definida com sucesso',
        user
      });

    } catch (error) {

      res.status(400).json({ error: error.message });

    }

  }

  // resetar senha de empresa (admin)
  static async resetarSenha(req, res) {

    try {

      const credenciais =
        await UserService.resetarSenhaEmpresa(req.params.id);

      res.json({
        message: 'Senha resetada com sucesso',
        ...credenciais
      });

    } catch (error) {

      res.status(400).json({ error: error.message });

    }

  }

  // enviar credenciais da empresa por e-mail (admin)
  static async enviarCredenciais(req, res) {

    try {

      const resultado =
        await UserService.enviarCredenciaisEmpresa(
          req.params.id,
          req.body.senha
        );

      res.json({
        message: 'Credenciais enviadas por e-mail',
        ...resultado
      });

    } catch (error) {

      res.status(400).json({ error: error.message });

    }

  }

  // excluir usuário (admin)
  static async remove(req, res) {

    try {

      await UserService.deleteUser(req.params.id);

      res.json({
        message: 'Usuário removido com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = UserController;
