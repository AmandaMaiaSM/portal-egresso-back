/**Notificações in-app de um usuário**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Notificacao = sequelize.define('Notificacao', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  // categoria do evento (candidatura, etapa, mensagem, entrevista...)
  tipo: {
    type: DataTypes.STRING,
    allowNull: true
  },

  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },

  texto: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // rota interna para onde a notificação leva
  link: {
    type: DataTypes.STRING,
    allowNull: true
  },

  lida: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }

});

module.exports = Notificacao;
