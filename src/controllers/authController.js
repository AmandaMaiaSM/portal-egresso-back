/**Controller de autenticação**/

const jwt = require('jsonwebtoken');

const User = require('../models/User');
const VerificacaoService = require('../services/verificacaoService');

const {
  comparePassword,
  hashPassword
} = require('../utils/crypto');

const { MENSAGEM_CONTA_DESATIVADA } = require('../constants/conta');

// mensagem genérica (não revela se o e-mail existe)
const MENSAGEM_GENERICA =
  'Se o e-mail estiver cadastrado, você receberá um código para redefinir a senha.';

// finalidades válidas para reenvio público de código
const FINALIDADES_REENVIO = ['cadastro', 'reset_senha'];

// aceita só texto nos campos de e-mail. No MySQL, comparar uma coluna de texto
// com número (ex.: { "email": 0 }) converte os dois lados para número e casa
// com praticamente qualquer e-mail — o que permitiria, por exemplo, usar o
// código de confirmação da própria conta para obter o token de outra.
// Qualquer valor que não seja string vira '' (e cai nas validações normais).
function texto(valor) {
  return typeof valor === 'string' ? valor : '';
}

// gera o JWT padrão do login
function gerarToken(user) {
  return jwt.sign(
    { id: user.id, tipo: user.tipo },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
}

// monta o objeto público do usuário devolvido no login
function usuarioPublico(user) {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    tipo: user.tipo,
    avatar_url: user.avatar_url,
    primeiro_acesso: user.primeiro_acesso
  };
}

class AuthController {

  static async login(req, res) {

    try {

      const email = texto(req.body.email);
      const { senha } = req.body;

      const user = await User.findOne({ where: { email } });

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      const senhaValida = await comparePassword(senha, user.senha);

      if (!senhaValida) {
        return res.status(401).json({ error: 'Senha inválida' });
      }

      // conta desativada pelo admin não entra. Checado só depois da senha,
      // para não revelar a situação da conta a quem não sabe a senha.
      if (user.ativo === false) {
        return res.status(403).json({
          error: MENSAGEM_CONTA_DESATIVADA,
          conta_desativada: true
        });
      }

      // bloqueia o login enquanto o e-mail não for confirmado
      if (user.email_verificado === false) {
        return res.status(403).json({
          error: 'E-mail ainda não confirmado. Verifique o código enviado.',
          email_nao_verificado: true,
          email: user.email
        });
      }

      res.json({
        message: 'Login realizado',
        token: gerarToken(user),
        usuario: usuarioPublico(user)
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }

  }

  // ─── CADASTRO: confirmar e-mail por código ───────────────────────────────

  static async verificarCadastro(req, res) {

    try {

      const email = texto(req.body.email);
      const { codigo } = req.body;

      if (!email || !codigo) {
        return res.status(400).json({ error: 'Informe o e-mail e o código' });
      }

      await VerificacaoService.validar({ email, finalidade: 'cadastro', codigo });

      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(400).json({ error: 'Código inválido ou expirado' });
      }

      user.email_verificado = true;
      await user.save();

      // o e-mail fica confirmado, mas conta desativada não recebe o login
      // automático (se for reativada, entra normalmente pelo login)
      if (user.ativo === false) {
        return res.status(403).json({
          error: MENSAGEM_CONTA_DESATIVADA,
          conta_desativada: true
        });
      }

      // já devolve o token para login automático após a confirmação
      res.json({
        message: 'E-mail confirmado com sucesso',
        token: gerarToken(user),
        usuario: usuarioPublico(user)
      });

    } catch (error) {
      res.status(400).json({ error: error.message });
    }

  }

  // reenvia um código público (cadastro ou reset). Sempre responde igual para
  // não revelar a existência do e-mail.
  static async reenviarCodigo(req, res) {

    try {

      const email = texto(req.body.email);
      const { finalidade } = req.body;

      if (!email || !FINALIDADES_REENVIO.includes(finalidade)) {
        return res.status(400).json({ error: 'Requisição inválida' });
      }

      const user = await User.findOne({ where: { email } });

      // só reenvia se fizer sentido; resposta é sempre genérica
      const deveEnviar =
        (finalidade === 'cadastro' && user && user.email_verificado === false) ||
        (finalidade === 'reset_senha' && user && user.ativo);

      if (deveEnviar) {
        try {
          await VerificacaoService.solicitar({
            email, finalidade, user_id: user.id
          });
        } catch (e) {
          console.warn('[email] falha ao reenviar código:', e.message);
        }
      }

      res.json({ message: 'Se aplicável, um novo código foi enviado.' });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }

  }

  // ─── ESQUECI A SENHA: envia código (mensagem genérica) ───────────────────

  static async esqueciSenha(req, res) {

    try {

      const email = texto(req.body.email);

      if (!email) {
        return res.status(400).json({ error: 'Informe um e-mail' });
      }

      const user = await User.findOne({ where: { email } });

      // só gera/envia se a conta existir e estiver ativa; resposta igual sempre
      if (user && user.ativo) {
        try {
          await VerificacaoService.solicitar({
            email, finalidade: 'reset_senha', user_id: user.id
          });
        } catch (e) {
          // não revela falha específica ao cliente (evita enumeração)
          console.warn('[reset-senha] falha ao enviar código:', e.message);
        }
      }

      res.json({ message: MENSAGEM_GENERICA });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }

  }

  // redefine a senha a partir do código enviado por e-mail
  static async redefinirSenha(req, res) {

    try {

      const email = texto(req.body.email);
      const { codigo, senha } = req.body;

      if (!email || !codigo || !senha) {
        return res.status(400).json({
          error: 'E-mail, código e nova senha são obrigatórios'
        });
      }

      if (String(senha).length < 6) {
        return res.status(400).json({
          error: 'A senha deve ter pelo menos 6 caracteres'
        });
      }

      await VerificacaoService.validar({ email, finalidade: 'reset_senha', codigo });

      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(400).json({ error: 'Código inválido ou expirado' });
      }

      user.senha = await hashPassword(senha);
      user.primeiro_acesso = false;
      await user.save();

      res.json({ message: 'Senha redefinida com sucesso' });

    } catch (error) {
      res.status(400).json({ error: error.message });
    }

  }

  // ─── TROCA DE E-MAIL (autenticado): código vai para o NOVO e-mail ────────

  static async solicitarTrocaEmail(req, res) {

    try {

      const novo_email = texto(req.body.novo_email);

      if (!novo_email) {
        return res.status(400).json({ error: 'Informe o novo e-mail' });
      }

      // o novo e-mail não pode já estar em uso
      const jaExiste = await User.findOne({ where: { email: novo_email } });
      if (jaExiste) {
        return res.status(400).json({ error: 'Este e-mail já está em uso' });
      }

      await VerificacaoService.solicitar({
        email: novo_email,
        finalidade: 'troca_email',
        user_id: req.user.id
      });

      res.json({ message: 'Código enviado para o novo e-mail' });

    } catch (error) {
      res.status(400).json({ error: error.message });
    }

  }

  static async confirmarTrocaEmail(req, res) {

    try {

      const { codigo } = req.body;

      if (!codigo) {
        return res.status(400).json({ error: 'Informe o código' });
      }

      // busca o código pendente deste usuário (o e-mail alvo está no registro)
      const registro = await VerificacaoService.validar({
        user_id: req.user.id,
        finalidade: 'troca_email',
        codigo
      });

      // garante que o novo e-mail ainda está livre no momento da troca
      const jaExiste = await User.findOne({ where: { email: registro.email } });
      if (jaExiste) {
        return res.status(400).json({ error: 'Este e-mail já está em uso' });
      }

      const user = await User.findByPk(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      user.email = registro.email;
      await user.save();

      res.json({ message: 'E-mail atualizado com sucesso', email: user.email });

    } catch (error) {
      res.status(400).json({ error: error.message });
    }

  }

  // ─── TROCA DE SENHA (autenticado): código vai para o e-mail da conta ─────

  static async solicitarTrocaSenha(req, res) {

    try {

      const user = await User.findByPk(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      await VerificacaoService.solicitar({
        email: user.email,
        finalidade: 'troca_senha',
        user_id: user.id
      });

      res.json({ message: 'Código enviado para o e-mail da conta' });

    } catch (error) {
      res.status(400).json({ error: error.message });
    }

  }

  static async confirmarTrocaSenha(req, res) {

    try {

      const { codigo, nova_senha } = req.body;

      if (!codigo || !nova_senha) {
        return res.status(400).json({ error: 'Informe o código e a nova senha' });
      }

      if (String(nova_senha).length < 6) {
        return res.status(400).json({
          error: 'A senha deve ter pelo menos 6 caracteres'
        });
      }

      const user = await User.findByPk(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      await VerificacaoService.validar({
        email: user.email,
        finalidade: 'troca_senha',
        codigo
      });

      user.senha = await hashPassword(nova_senha);
      user.primeiro_acesso = false;
      await user.save();

      res.json({ message: 'Senha alterada com sucesso' });

    } catch (error) {
      res.status(400).json({ error: error.message });
    }

  }

}

module.exports = AuthController;
