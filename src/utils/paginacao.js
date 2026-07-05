/**
 * Paginação opcional e retrocompatível para listagens.
 *
 * - Sem ?page e sem ?limit  -> retorna null (o service devolve o array completo,
 *   mantendo o contrato atual do frontend).
 * - Com ?page e/ou ?limit   -> devolve { page, limit, offset } e o service
 *   responde no envelope { data, total, page, limit, totalPages }.
 */

const LIMIT_MAX = 100;
const LIMIT_PADRAO = 10;

function opcoesPaginacao(query = {}) {
  const page = parseInt(query.page, 10);
  const limit = parseInt(query.limit, 10);

  // só pagina quando algum dos parâmetros foi informado
  if (!Number.isInteger(page) && !Number.isInteger(limit)) {
    return null;
  }

  const pageNum = Number.isInteger(page) && page > 0 ? page : 1;
  const limitNum = Number.isInteger(limit) && limit > 0
    ? Math.min(limit, LIMIT_MAX)
    : LIMIT_PADRAO;

  return {
    page: pageNum,
    limit: limitNum,
    offset: (pageNum - 1) * limitNum,
  };
}

function envelope(rows, total, opcoes) {
  return {
    data: rows,
    total,
    page: opcoes.page,
    limit: opcoes.limit,
    totalPages: Math.max(1, Math.ceil(total / opcoes.limit)),
  };
}

module.exports = { opcoesPaginacao, envelope };
