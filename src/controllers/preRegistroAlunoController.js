const xlsx = require('xlsx');
const PreRegistroAlunoService = require('../services/preRegistroAlunoService');

class PreRegistroAlunoController {

  static async listar(req, res) {
    try {
      const registros = await PreRegistroAlunoService.listar();
      res.json(registros);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async buscarPorId(req, res) {
    try {
      const registro = await PreRegistroAlunoService.buscarPorId(req.params.id);
      res.json(registro);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async criar(req, res) {
    try {
      const registro = await PreRegistroAlunoService.criar(req.body);
      res.status(201).json(registro);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async atualizar(req, res) {
    try {
      const registro = await PreRegistroAlunoService.atualizar(req.params.id, req.body);
      res.json(registro);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async deletar(req, res) {
    try {
      await PreRegistroAlunoService.deletar(req.params.id);
      res.json({ message: 'Registro removido com sucesso' });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async importarExcel(req, res) {
    try {
      if (!req.file) return res.status(400).json({ error: 'Arquivo não enviado' });

      const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = xlsx.utils.sheet_to_json(sheet, { defval: null });

      // aceita colunas em maiúsculo ou minúsculo
      const registros = rows.map((row) => ({
        cpf: row.cpf ?? row.CPF ?? null,
        nome: row.nome ?? row.NOME ?? null,
      }));

      const resultado = await PreRegistroAlunoService.importarEmMassa(registros);
      res.status(201).json(resultado);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

}

module.exports = PreRegistroAlunoController;
