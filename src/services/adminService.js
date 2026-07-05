/**Regras de negócio do painel administrativo**/

const User = require('../models/User');
const Vaga = require('../models/Vaga');
const Candidatura = require('../models/Candidatura');
const Noticia = require('../models/Noticia');
const Emprego = require('../models/Emprego');

class AdminService {

  // números agregados para o dashboard
  static async getDashboard() {

    const [
      total_alunos,
      total_empresas,
      total_noticias,
      total_vagas_ativas,
      total_candidaturas,
      total_contratados
    ] = await Promise.all([
      User.count({ where: { tipo: 'aluno' } }),
      User.count({ where: { tipo: 'empresa' } }),
      Noticia.count(),
      Vaga.count({ where: { status: 'ativa' } }),
      Candidatura.count(),
      Emprego.count()
    ]);

    return {
      total_alunos,
      total_empresas,
      total_noticias,
      total_vagas_ativas,
      total_candidaturas,
      total_contratados
    };

  }

}

module.exports = AdminService;
