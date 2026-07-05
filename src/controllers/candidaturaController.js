/**Controller de candidaturas**/

const CandidaturaService =
  require('../services/candidaturaService');
const MensagemService =
  require('../services/mensagemService');
const { opcoesPaginacao } = require('../utils/paginacao');

class CandidaturaController {

  // candidatar-se a uma vaga (aluno)
  static async create(req, res) {

    try {

      // validar aluno
      if (req.user.tipo !== 'aluno') {

        return res.status(403).json({
          error: 'Apenas alunos podem se candidatar'
        });

      }

      const candidatura =
        await CandidaturaService.criar(
          req.user.id,
          req.body.vaga_id
        );

      res.status(201).json({
        message: 'Candidatura realizada com sucesso',
        candidatura
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // listar todas as candidaturas (admin)
  static async getAll(req, res) {

    try {

      const candidaturas =
        await CandidaturaService.getTodas(opcoesPaginacao(req.query), req.query);

      res.json(candidaturas);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // candidaturas do aluno logado
  static async getMinhas(req, res) {

    try {

      const candidaturas =
        await CandidaturaService.getMinhas(req.user.id);

      res.json(candidaturas);

    } catch (error) {

      res.status(500).json({
        error: error.message
      });

    }

  }

  // candidatos de uma vaga (empresa dona ou admin)
  static async getPorVaga(req, res) {

    try {

      const candidaturas =
        await CandidaturaService.getPorVaga(
          req.params.vagaId,
          req.user
        );

      res.json(candidaturas);

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // mover a candidatura de etapa no funil (empresa dona ou admin)
  static async moverEtapa(req, res) {

    try {

      const candidatura =
        await CandidaturaService.moverEtapa(
          req.params.id,
          req.body.etapa,
          req.user,
          req.body.motivo
        );

      res.json({
        message: 'Etapa atualizada com sucesso',
        candidatura
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // mover várias candidaturas de uma vez (ações em massa)
  static async moverLote(req, res) {

    try {

      const movidas =
        await CandidaturaService.moverLote(
          req.body.ids,
          req.body.etapa,
          req.user,
          req.body.motivo
        );

      res.json({
        message: 'Candidaturas atualizadas',
        total: movidas.length
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

  // agendar entrevista (empresa dona ou admin)
  static async agendarEntrevista(req, res) {
    try {
      const candidatura = await CandidaturaService.agendarEntrevista(
        req.params.id, req.body, req.user
      );
      res.json({ message: 'Entrevista agendada', candidatura });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // aluno confirma/recusa a entrevista
  static async confirmarEntrevista(req, res) {
    try {
      const candidatura = await CandidaturaService.confirmarEntrevista(
        req.params.id, req.body.confirmada, req.user
      );
      res.json({ message: 'Resposta registrada', candidatura });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // listar mensagens da candidatura (participantes)
  static async getMensagens(req, res) {
    try {
      const mensagens = await MensagemService.listar(req.params.id, req.user);
      res.json(mensagens);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // enviar mensagem na candidatura (participantes)
  static async postMensagem(req, res) {
    try {
      const mensagem = await MensagemService.criar(req.params.id, req.user, req.body.texto);
      res.status(201).json(mensagem);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // cancelar candidatura (aluno dono ou admin)
  static async remove(req, res) {

    try {

      await CandidaturaService.cancelar(
        req.params.id,
        req.user
      );

      res.json({
        message: 'Candidatura cancelada com sucesso'
      });

    } catch (error) {

      res.status(400).json({
        error: error.message
      });

    }

  }

}

module.exports = CandidaturaController;
