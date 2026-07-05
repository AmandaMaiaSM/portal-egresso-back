/**Model da tabela de vagas**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Vaga = sequelize.define('Vaga', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },

  descricao: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  
  // curso da vaga (texto — mantido para exibição e compatibilidade)
  curso: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // curso da vaga (FK — base da compatibilidade aluno↔vaga)
  curso_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  // setor / área da vaga
  setor: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // detalhamento rico da vaga
  requisitos: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  beneficios: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // presencial | remoto | hibrido
  modalidade: {
    type: DataTypes.STRING,
    allowNull: true
  },

  salario_min: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  salario_max: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  // quando true, salário "a combinar" (ignora min/max)
  salario_combinar: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  carga_horaria: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // número de vagas abertas (≠ limite de candidaturas)
  vagas_quantidade: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  // etapas ativas do funil desta vaga (JSON serializado), ex: ["inscrito",...]
  // exposto em JS como array via get/set
  etapas: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue('etapas');
      if (!raw) return null;
      try {
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : null;
      } catch {
        return null;
      }
    },
    set(valor) {
      this.setDataValue(
        'etapas',
        Array.isArray(valor) ? JSON.stringify(valor) : null
      );
    }
  },

  // período de inscrição
  data_inicio: {
    type: DataTypes.DATE,
    allowNull: true
  },

  data_fim: {
    type: DataTypes.DATE,
    allowNull: true
  },

  // situação da vaga
  status: {
    type: DataTypes.ENUM(
      'ativa',
      'encerrada',
      'pausada'
    ),
    defaultValue: 'ativa'
  },

  // limite máximo
  limite_candidaturas: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  // quantidade atual
  candidaturas_atuais: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }

});

module.exports = Vaga;