/**Histórico de empregos**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Emprego = sequelize.define('Emprego', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  aluno_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  vaga_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  
  data_contratacao: {
    type: DataTypes.DATE,
    allowNull: false
  },

  data_desligamento: {
    type: DataTypes.DATE,
    allowNull: true
  }

});

module.exports = Emprego;