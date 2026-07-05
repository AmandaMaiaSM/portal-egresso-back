/**Model da tabela de slides do carrossel**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Slide = sequelize.define('Slide', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },

  subtitulo: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // imagem do banner (URL ou base64)
  imagem_url: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  // link de destino ao clicar no slide
  link: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // posição do slide no carrossel
  ordem: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  // permite ocultar o slide sem apagá-lo
  ativo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }

});

module.exports = Slide;
