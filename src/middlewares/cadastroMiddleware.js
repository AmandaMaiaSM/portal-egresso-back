/**
 * Middleware da rota de cadastro (POST /users).
 *
 * A rota continua pública para o auto-cadastro do aluno (que envia a própria
 * senha e confirma o e-mail por código). Já as contas que o admin cria —
 * empresa, ou aluno sem senha (recebe senha inicial gerada) — exigem um
 * admin logado; sem isso, qualquer pessoa poderia criar essas contas
 * chamando a API diretamente.
 */

const authMiddleware = require('./authMiddleware');
const adminMiddleware = require('./adminMiddleware');

module.exports = (req, res, next) => {

  const { tipo, senha } = req.body || {};

  const criadaPeloAdmin =
    tipo === 'empresa' || (tipo === 'aluno' && !senha);

  if (!criadaPeloAdmin) {
    return next();
  }

  return authMiddleware(req, res, () => adminMiddleware(req, res, next));

};
