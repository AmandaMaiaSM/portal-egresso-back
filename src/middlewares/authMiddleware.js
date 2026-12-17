/**Middleware JWT**/

const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { MENSAGEM_CONTA_DESATIVADA } = require('../constants/conta');

module.exports = async (req, res, next) => {

  let decoded;

  try {

    // pegar header (formato padrão: "Bearer <token>")
    const authHeader =
      req.headers.authorization;

    // validar header
    if (!authHeader) {

      return res.status(401).json({
        error: 'Token não enviado'
      });

    }

    // extrair token, aceitando com ou sem o prefixo "Bearer "
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    // verificar token
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

  } catch (error) {

    return res.status(401).json({
      error: 'Token inválido'
    });

  }

  // o token vale por 1 dia: confere no banco se a conta ainda existe e está
  // ativa, para que excluir ou desativar uma conta derrube a sessão na hora
  try {

    const conta = await User.findByPk(decoded.id, {
      attributes: ['id', 'ativo']
    });

    if (!conta) {
      return res.status(401).json({
        error: 'Sessão inválida. Faça login novamente.'
      });
    }

    if (conta.ativo === false) {
      return res.status(401).json({
        error: MENSAGEM_CONTA_DESATIVADA,
        conta_desativada: true
      });
    }

  } catch (error) {

    return res.status(500).json({
      error: 'Não foi possível validar a sessão. Tente novamente.'
    });

  }

  // salvar usuário (mesmo formato de antes: dados do token)
  req.user = decoded;

  next();

};
