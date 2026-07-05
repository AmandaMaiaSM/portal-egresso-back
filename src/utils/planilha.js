/**
 * Utilitários compartilhados para catálogos simples (Curso, Habilidade):
 * geração de identificador e parsing de planilhas Excel.
 */

const xlsx = require('xlsx');

// gera um identificador a partir do nome (slug sem acento)
function gerarIdentificador(nome) {
  return String(nome)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '_');
}

// lê um buffer de Excel e devolve registros { nome, identificador }
// gerando o identificador automaticamente quando ausente
function lerCatalogoExcel(buffer) {
  const workbook = xlsx.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(sheet, { defval: null });

  const validos = rows
    .map((row) => {
      const nome = row.nome ?? row.NOME ?? null;
      const identificadorRaw = row.identificador ?? row.IDENTIFICADOR ?? null;
      if (!nome) return null;
      return {
        nome: String(nome).trim(),
        identificador: identificadorRaw
          ? String(identificadorRaw).trim()
          : gerarIdentificador(String(nome)),
      };
    })
    .filter(Boolean);

  return { total: rows.length, validos };
}

module.exports = {
  gerarIdentificador,
  lerCatalogoExcel,
};
