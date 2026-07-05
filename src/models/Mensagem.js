/**Mensagens trocadas dentro de uma candidatura (chat candidato↔empresa)**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Mensagem = sequelize.define('Mensagem', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  candidatura_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  autor_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  // quem enviou: 'aluno' | 'empresa'
  autor_tipo: {
    type: DataTypes.STRING,
    allowNull: false
  },

  texto: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  lida: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }

});

module.exports = Mensagem;
