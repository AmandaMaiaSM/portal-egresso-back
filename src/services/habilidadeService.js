/**Regras de negócio das habilidades (catálogo)**/

const Habilidade = require('../models/Habilidade');
const { criarCatalogoService } = require('./catalogoService');

module.exports = criarCatalogoService(Habilidade, {
  artigo: 'uma',
  singular: 'habilidade',
  singularMaiusculo: 'Habilidade',
  genero: 'a',
});
