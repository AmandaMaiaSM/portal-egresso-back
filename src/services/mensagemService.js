/**Regras de negócio do chat por candidatura**/

const Mensagem = require('../models/Mensagem');
const Candidatura = require('../models/Candidatura');
const Vaga = require('../models/Vaga');
const User = require('../models/User');
const NotificacaoService = require('./notificacaoService');

// carrega a candidatura + vaga e valida que o usuário participa dela
async function carregarComAcesso(candidatura_id, user) {
  const candidatura = await Candidatura.findByPk(candidatura_id, {
    include: [{ model: Vaga, as: 'vaga', attributes: ['id', 'titulo', 'empresa_id'] }]
  });

  if (!candidatura) {
    throw new Error('Candidatura não encontrada');
  }

  const ehAluno = candidatura.aluno_id === user.id;
  const ehEmpresa = candidatura.vaga && candidatura.vaga.empresa_id === user.id;
  const ehAdmin = user.tipo === 'admin';

  if (!ehAluno && !ehEmpresa && !ehAdmin) {
    throw new Error('Sem permissão para acessar esta conversa');
  }

  return { candidatura, ehAluno };
}

class MensagemService {

  // lista as mensagens de uma candidatura (ordem cronológica)
  static async listar(candidatura_id, user) {
    await carregarComAcesso(candidatura_id, user);

    return await Mensagem.findAll({
      where: { candidatura_id },
      order: [['id', 'ASC']],
      include: [{ model: User, as: 'autor', attributes: ['id', 'nome', 'avatar_url'] }]
    });
  }

  // envia uma mensagem e notifica o outro lado
  static async criar(candidatura_id, user, texto) {
    if (!texto || !texto.trim()) {
      throw new Error('Mensagem vazia');
    }

    const { candidatura, ehAluno } = await carregarComAcesso(candidatura_id, user);

    const autor_tipo = ehAluno ? 'aluno' : 'empresa';

    const mensagem = await Mensagem.create({
      candidatura_id,
      autor_id: user.id,
      autor_tipo,
      texto: texto.trim()
    });

    // notifica o destinatário (o outro participante da candidatura)
    const destinatario = ehAluno ? candidatura.vaga.empresa_id : candidatura.aluno_id;
    const linkBase = ehAluno ? '/painel-empresa/candidatos' : '/painel-aluno/minhas-candidaturas';

    await NotificacaoService.criar({
      usuario_id: destinatario,
      tipo: 'mensagem',
      titulo: 'Nova mensagem',
      texto: `${user.nome || 'Alguém'} enviou uma mensagem sobre "${candidatura.vaga.titulo}".`,
      link: linkBase
    });

    return mensagem;
  }

}

module.exports = MensagemService;
