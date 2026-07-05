const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PreRegistroAluno = sequelize.define('PreRegistroAluno', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  nome: {
    type: DataTypes.STRING,
    allowNull: true
  },

  cpf: {
    type: DataTypes.STRING,
    allowNull: false
  },

  ativo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }

}, {
  tableName: 'pre_registro_aluno'
});

module.exports = PreRegistroAluno;
