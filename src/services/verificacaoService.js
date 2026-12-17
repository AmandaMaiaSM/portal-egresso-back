/**Regras de negócio dos códigos de verificação por e-mail**/

const { Op } = require('sequelize');

const CodigoVerificacao = require('../models/CodigoVerificacao');
const { hashData, gerarCodigoVerificacao } = require('../utils/crypto');
const { enviarEmail, templateCodigo } = require('../utils/email');

// validade do código: 10 minutos
const CODIGO_TTL_MS = 10 * 60 * 1000;

// máximo de tentativas erradas antes de travar o código
const MAX_TENTATIVAS = 5;

class VerificacaoService {

  // gera um código, salva só o hash, invalida os anteriores e envia por e-mail
  static async solicitar({ email, finalidade, user_id = null }) {

    // só texto (ver authController: no MySQL, número casaria com qualquer e-mail)
    if (!email || typeof email !== 'string') throw new Error('E-mail é obrigatório');
    if (!finalidade) throw new Error('Finalidade é obrigatória');

    // invalida códigos anteriores ainda válidos da mesma finalidade/e-mail
    await CodigoVerificacao.update(
      { consumido_em: new Date() },
      {
        where: {
          email,
          finalidade,
          consumido_em: null
        }
      }
    );

    const codigo = gerarCodigoVerificacao();

    await CodigoVerificacao.create({
      email,
      codigo_hash: hashData(codigo),
      finalidade,
      user_id,
      expira_em: new Date(Date.now() + CODIGO_TTL_MS),
      tentativas: 0,
      consumido_em: null
    });

    // envio pode lançar erro (propaga para o controller informar o usuário)
    await enviarEmail({
      para: email,
      assunto: `${TITULO_ASSUNTO(finalidade)} - Portal Egresso IEMA`,
      html: templateCodigo(finalidade, codigo)
    });

    return true;
  }

  // valida um código; em sucesso, marca como consumido (uso único) e retorna
  // o registro (com user_id e email). Lança erro quando inválido/expirado.
  // Busca pelo e-mail OU pelo user_id (troca de e-mail confirma pelo usuário).
  static async validar({ email, user_id, finalidade, codigo }) {

    if ((!email && !user_id) || !finalidade || !codigo) {
      throw new Error('Código inválido ou expirado');
    }

    // só texto (ver authController: no MySQL, número casaria com qualquer e-mail)
    if (email && typeof email !== 'string') {
      throw new Error('Código inválido ou expirado');
    }

    const where = {
      finalidade,
      consumido_em: null,
      expira_em: { [Op.gt]: new Date() }
    };
    if (email) where.email = email;
    if (user_id) where.user_id = user_id;

    const registro = await CodigoVerificacao.findOne({
      where,
      order: [['createdAt', 'DESC']]
    });

    if (!registro) {
      throw new Error('Código inválido ou expirado');
    }

    if (registro.tentativas >= MAX_TENTATIVAS) {
      throw new Error('Código bloqueado por excesso de tentativas. Solicite um novo.');
    }

    const codigoLimpo = String(codigo).trim().toUpperCase();

    if (registro.codigo_hash !== hashData(codigoLimpo)) {
      registro.tentativas += 1;
      await registro.save();
      throw new Error('Código inválido ou expirado');
    }

    // sucesso: uso único
    registro.consumido_em = new Date();
    await registro.save();

    return registro;
  }

}

// assunto curto do e-mail por finalidade
function TITULO_ASSUNTO(finalidade) {
  const mapa = {
    cadastro: 'Confirmação de cadastro',
    reset_senha: 'Redefinição de senha',
    troca_email: 'Confirmação de novo e-mail',
    troca_senha: 'Confirmação de troca de senha'
  };
  return mapa[finalidade] || 'Código de verificação';
}

module.exports = VerificacaoService;
