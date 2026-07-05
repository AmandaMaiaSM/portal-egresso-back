/**Model da tabela de módulos de uma trilha**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Modulo = sequelize.define('Modulo', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  // trilha à qual o módulo pertence
  trilha_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },

  descricao: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // posição do módulo dentro da trilha
  ordem: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }

});

module.exports = Modulo;
