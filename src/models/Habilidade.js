const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Habilidade = sequelize.define('Habilidade', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },

  identificador: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  }

});

module.exports = Habilidade;
