/**Model da tabela de diretores**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Diretor = sequelize.define('Diretor', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },

  cargo: {
    type: DataTypes.STRING,
    allowNull: true
  },

  email: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // unidade à qual o diretor está vinculado
  unidade_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }

});

module.exports = Diretor;
