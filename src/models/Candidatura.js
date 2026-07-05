/**Model da tabela de candidaturas**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Candidatura = sequelize.define('Candidatura', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  aluno_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  vaga_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  // etapa atual no funil (configurável por vaga) — ver constants/pipeline.js
  etapa: {
    type: DataTypes.STRING,
    defaultValue: 'inscrito'
  },

  // motivo quando a candidatura é reprovada (feedback ao candidato)
  motivo_reprovacao: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // agendamento de entrevista (Bloco 4)
  entrevista_data: {
    type: DataTypes.DATE,
    allowNull: true
  },

  entrevista_local: {
    type: DataTypes.STRING,
    allowNull: true
  },

  entrevista_link: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // null = sem resposta; true = confirmada; false = recusada
  entrevista_confirmada: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  }

});


module.exports = Candidatura;