/**Model da tabela de trilhas de cursos**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Trilha = sequelize.define('Trilha', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // ex: "Frontend", "Administração"
  tema: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // ex: "Iniciante", "Intermediário"
  nivel: {
    type: DataTypes.STRING,
    allowNull: true
  },

  descricao: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // carga horária total
  horas: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  imagem_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // permite ocultar a trilha sem apagá-la
  ativo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }

});

module.exports = Trilha;
