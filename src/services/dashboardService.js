/**Métricas agregadas para os dashboards (funil + série temporal)**/

const sequelize = require('../config/database');
const { ETAPAS } = require('../constants/pipeline');

// monta o funil completo (todas as etapas, mesmo as zeradas) a partir de linhas {etapa,total}
function montarFunil(rows) {
  const mapa = {};
  rows.forEach((r) => { mapa[r.etapa] = Number(r.total); });
  return Object.keys(ETAPAS).map((chave) => ({
    etapa: chave,
    rotulo: ETAPAS[chave].rotulo,
    total: mapa[chave] || 0
  }));
}

// série dos últimos N meses (preenche meses sem dados com 0)
function montarSerie(rows, meses) {
  const mapa = {};
  rows.forEach((r) => { mapa[r.mes] = Number(r.total); });

  const serie = [];
  const hoje = new Date();
  for (let i = meses - 1; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    serie.push({ mes: chave, total: mapa[chave] || 0 });
  }
  return serie;
}

class DashboardService {

  // funil + série do sistema todo (admin)
  static async getAdmin(meses = 6) {
    const [funilRows] = await sequelize.query(
      'SELECT etapa, COUNT(*) AS total FROM `Candidaturas` GROUP BY etapa'
    );

    // createdAt é gravado em UTC; o mês é agrupado em UTC (como no Postgres)
    const [serieRows] = await sequelize.query(
      `SELECT DATE_FORMAT(\`createdAt\`, '%Y-%m') AS mes, COUNT(*) AS total
       FROM \`Candidaturas\`
       WHERE \`createdAt\` >= :desde
       GROUP BY mes ORDER BY mes`,
      { replacements: { desde: desdeMeses(meses) } }
    );

    return { funil: montarFunil(funilRows), serie: montarSerie(serieRows, meses) };
  }

  // funil + série das vagas de uma empresa
  static async getEmpresa(empresa_id, meses = 6) {
    const [funilRows] = await sequelize.query(
      `SELECT c.etapa AS etapa, COUNT(*) AS total
       FROM \`Candidaturas\` c JOIN \`Vagas\` v ON v.id = c.vaga_id
       WHERE v.empresa_id = :eid GROUP BY c.etapa`,
      { replacements: { eid: empresa_id } }
    );

    const [serieRows] = await sequelize.query(
      `SELECT DATE_FORMAT(c.\`createdAt\`, '%Y-%m') AS mes, COUNT(*) AS total
       FROM \`Candidaturas\` c JOIN \`Vagas\` v ON v.id = c.vaga_id
       WHERE v.empresa_id = :eid AND c.\`createdAt\` >= :desde
       GROUP BY mes ORDER BY mes`,
      { replacements: { eid: empresa_id, desde: desdeMeses(meses) } }
    );

    return { funil: montarFunil(funilRows), serie: montarSerie(serieRows, meses) };
  }

}

// data de corte (início do mês, N-1 meses atrás)
function desdeMeses(meses) {
  const d = new Date();
  d.setMonth(d.getMonth() - (meses - 1));
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

module.exports = DashboardService;
