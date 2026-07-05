/**Tabela de junção N:N entre alunos (User) e habilidades**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const AlunoHabilidade = sequelize.define('AlunoHabilidade', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  aluno_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  habilidade_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }

}, {
  indexes: [
    // evita vincular a mesma habilidade duas vezes ao mesmo aluno
    { unique: true, fields: ['aluno_id', 'habilidade_id'] }
  ]
});

module.exports = AlunoHabilidade;
