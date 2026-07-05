/** Conteúdo de um módulo de trilha: vídeo (YouTube), documento (Drive) ou texto markdown **/

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Conteudo = sequelize.define('Conteudo', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  modulo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // 'video' = link YouTube, 'documento' = link Google Drive, 'texto' = markdown
  tipo: {
    type: DataTypes.ENUM('video', 'documento', 'texto'),
    allowNull: false
  },

  // URL do YouTube ou Google Drive (para tipo video/documento)
  url: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // Corpo em markdown (para tipo texto)
  corpo_md: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  ordem: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }

});

module.exports = Conteudo;
