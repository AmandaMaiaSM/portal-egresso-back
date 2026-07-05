/**Regras de negócio dos cursos (catálogo)**/

const Curso = require('../models/Curso');
const { criarCatalogoService } = require('./catalogoService');

module.exports = criarCatalogoService(Curso, {
  artigo: 'um',
  singular: 'curso',
  singularMaiusculo: 'Curso',
  genero: 'o',
});
