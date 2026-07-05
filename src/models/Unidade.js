/**Model da tabela de unidades**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Unidade = sequelize.define('Unidade', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },

  cidade: {
    type: DataTypes.STRING,
    allowNull: true
  },

  estado: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // permite desativar a unidade sem apagá-la
  ativo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }

});

module.exports = Unidade;
