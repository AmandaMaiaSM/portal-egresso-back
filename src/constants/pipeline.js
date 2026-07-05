/**
 * Catálogo canônico das etapas do funil de recrutamento (configurável por vaga).
 * Fonte única no back-end; o front espelha em src/constants/candidaturaStatus.ts.
 */

const ETAPAS = {
  inscrito:   { chave: 'inscrito',   rotulo: 'Inscrito',      tipo: 'inicial' },
  analise:    { chave: 'analise',    rotulo: 'Em análise',    tipo: 'intermediaria' },
  entrevista: { chave: 'entrevista', rotulo: 'Entrevista',    tipo: 'intermediaria' },
  teste:      { chave: 'teste',      rotulo: 'Teste técnico', tipo: 'intermediaria' },
  aprovado:   { chave: 'aprovado',   rotulo: 'Aprovado',      tipo: 'intermediaria' },
  contratado: { chave: 'contratado', rotulo: 'Contratado',    tipo: 'final' },
  reprovado:  { chave: 'reprovado',  rotulo: 'Reprovado',     tipo: 'lateral' },
};

const ETAPA_INICIAL = 'inscrito';
const ETAPA_CONTRATADO = 'contratado';
const ETAPA_REPROVADO = 'reprovado';

// etapas que a empresa pode ligar/desligar/ordenar por vaga
const ETAPAS_CONFIGURAVEIS = ['analise', 'entrevista', 'teste', 'aprovado'];

// funil padrão ao criar uma vaga
const ETAPAS_PADRAO = ['inscrito', 'analise', 'entrevista', 'teste', 'aprovado', 'contratado'];

// garante inscrito como 1ª e contratado como última; remove desconhecidas/duplicadas
function normalizarEtapas(etapas) {
  let lista = Array.isArray(etapas) ? etapas.filter((e) => ETAPAS[e]) : [];
  lista = [...new Set(lista)].filter(
    (e) => e !== ETAPA_INICIAL && e !== ETAPA_CONTRATADO && e !== ETAPA_REPROVADO
  );
  return [ETAPA_INICIAL, ...lista, ETAPA_CONTRATADO];
}

// próxima etapa ao "avançar" o candidato, dado o funil da vaga
function proximaEtapa(etapasVaga, atual) {
  const funil = normalizarEtapas(etapasVaga);
  const i = funil.indexOf(atual);
  if (i === -1 || i === funil.length - 1) return null;
  return funil[i + 1];
}

// a etapa é permitida para a vaga? (reprovado é lateral, sempre permitido)
function etapaValida(etapasVaga, etapa) {
  if (etapa === ETAPA_REPROVADO) return true;
  return normalizarEtapas(etapasVaga).includes(etapa);
}

module.exports = {
  ETAPAS,
  ETAPA_INICIAL,
  ETAPA_CONTRATADO,
  ETAPA_REPROVADO,
  ETAPAS_CONFIGURAVEIS,
  ETAPAS_PADRAO,
  normalizarEtapas,
  proximaEtapa,
  etapaValida,
};
