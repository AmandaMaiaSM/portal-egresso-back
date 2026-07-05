/**Model de notícias**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Noticia = sequelize.define('Noticia', {

  // ID
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  // título
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // conteúdo
  conteudo: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  // categoria / etiqueta exibida no card
  tag: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // resumo curto exibido nas listagens
  resumo: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // imagem (URL ou base64)
  imagem_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // link externo opcional
  link_externo: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // estado de publicação
  status: {
    type: DataTypes.ENUM(
      'rascunho',
      'publicado',
      'arquivado'
    ),
    defaultValue: 'rascunho'
  },

  // data em que foi publicada
  data_publicacao: {
    type: DataTypes.DATE,
    allowNull: true
  },

  // admin responsável
  admin_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }

});


module.exports = Noticia;