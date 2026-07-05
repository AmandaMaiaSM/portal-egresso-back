/**
 * Relações entre os models (associations).
 *
 * Centralizar as associações em um único arquivo deixa o mapa de
 * relacionamentos fácil de ler e evita dependência circular entre models.
 * É carregado uma vez no server.js, depois dos models e antes do sync.
 */

const User = require('./User');
const Curso = require('./Curso');
const Habilidade = require('./Habilidade');
const AlunoHabilidade = require('./AlunoHabilidade');
const VagaHabilidade = require('./VagaHabilidade');
const Vaga = require('./Vaga');
const Candidatura = require('./Candidatura');
const Noticia = require('./Noticia');
const Emprego = require('./Emprego');
const Depoimento = require('./Depoimento');
const Trilha = require('./Trilha');
const Modulo = require('./Modulo');
const Conteudo = require('./Conteudo');
const ProgressoTrilha = require('./ProgressoTrilha');
const ProgressoConteudo = require('./ProgressoConteudo');
const Unidade = require('./Unidade');
const Diretor = require('./Diretor');
const Mensagem = require('./Mensagem');
const Notificacao = require('./Notificacao');

// =============================
// CURSOS
// =============================

User.belongsTo(Curso, { foreignKey: 'curso_id', as: 'cursoTecnico' });
Curso.hasMany(User,  { foreignKey: 'curso_id', as: 'alunos' });

// uma vaga é direcionada a um curso técnico
Vaga.belongsTo(Curso, { foreignKey: 'curso_id', as: 'cursoTecnico' });
Curso.hasMany(Vaga,  { foreignKey: 'curso_id', as: 'vagas' });

// =============================
// HABILIDADES (N:N com alunos)
// =============================

User.belongsToMany(Habilidade, {
  through: AlunoHabilidade,
  foreignKey: 'aluno_id',
  otherKey: 'habilidade_id',
  as: 'habilidadesRel'
});

Habilidade.belongsToMany(User, {
  through: AlunoHabilidade,
  foreignKey: 'habilidade_id',
  otherKey: 'aluno_id',
  as: 'alunos'
});

// habilidades requeridas por uma vaga (N:N)
Vaga.belongsToMany(Habilidade, {
  through: VagaHabilidade,
  foreignKey: 'vaga_id',
  otherKey: 'habilidade_id',
  as: 'habilidadesRel'
});

Habilidade.belongsToMany(Vaga, {
  through: VagaHabilidade,
  foreignKey: 'habilidade_id',
  otherKey: 'vaga_id',
  as: 'vagas'
});

// =============================
// VAGAS
// =============================

// uma empresa (User) publica várias vagas
User.hasMany(Vaga, { foreignKey: 'empresa_id', as: 'vagas' });
Vaga.belongsTo(User, { foreignKey: 'empresa_id', as: 'empresa' });

// =============================
// CANDIDATURAS
// =============================

// uma candidatura pertence a um aluno e a uma vaga
Candidatura.belongsTo(User, { foreignKey: 'aluno_id', as: 'aluno' });
Candidatura.belongsTo(Vaga, { foreignKey: 'vaga_id', as: 'vaga' });

Vaga.hasMany(Candidatura, { foreignKey: 'vaga_id', as: 'candidaturas' });
User.hasMany(Candidatura, { foreignKey: 'aluno_id', as: 'candidaturas' });

// =============================
// NOTÍCIAS
// =============================

// uma notícia é escrita por um admin (User)
Noticia.belongsTo(User, { foreignKey: 'admin_id', as: 'autor' });

// =============================
// EMPREGOS (contratações)
// =============================

// um emprego liga um aluno, uma empresa e uma vaga
Emprego.belongsTo(User, { foreignKey: 'aluno_id', as: 'aluno' });
Emprego.belongsTo(User, { foreignKey: 'empresa_id', as: 'empresa' });
Emprego.belongsTo(Vaga, { foreignKey: 'vaga_id', as: 'vaga' });

// =============================
// DEPOIMENTOS
// =============================

// um depoimento pertence a um aluno (User)
Depoimento.belongsTo(User, { foreignKey: 'aluno_id', as: 'aluno' });

// =============================
// TRILHAS
// =============================

// uma trilha tem vários módulos
Trilha.hasMany(Modulo, { foreignKey: 'trilha_id', as: 'modulos' });
Modulo.belongsTo(Trilha, { foreignKey: 'trilha_id', as: 'trilha' });

// um módulo tem vários conteúdos (vídeo / documento / texto)
Modulo.hasMany(Conteudo, { foreignKey: 'modulo_id', as: 'conteudos' });
Conteudo.belongsTo(Modulo, { foreignKey: 'modulo_id', as: 'modulo' });

// progresso liga um aluno a uma trilha
ProgressoTrilha.belongsTo(User, { foreignKey: 'aluno_id', as: 'aluno' });
ProgressoTrilha.belongsTo(Trilha, { foreignKey: 'trilha_id', as: 'trilha' });

// progresso de conteúdo liga um aluno a um conteúdo
ProgressoConteudo.belongsTo(User, { foreignKey: 'aluno_id', as: 'aluno' });
ProgressoConteudo.belongsTo(Conteudo, { foreignKey: 'conteudo_id', as: 'conteudo' });
Conteudo.hasMany(ProgressoConteudo, { foreignKey: 'conteudo_id', as: 'progressos' });

// =============================
// UNIDADES E DIRETORES
// =============================

// uma unidade tem vários diretores
Unidade.hasMany(Diretor, { foreignKey: 'unidade_id', as: 'diretores' });
Diretor.belongsTo(Unidade, { foreignKey: 'unidade_id', as: 'unidade' });

// =============================
// MENSAGENS (chat por candidatura)
// =============================

Mensagem.belongsTo(Candidatura, { foreignKey: 'candidatura_id', as: 'candidatura' });
Candidatura.hasMany(Mensagem, { foreignKey: 'candidatura_id', as: 'mensagens' });
Mensagem.belongsTo(User, { foreignKey: 'autor_id', as: 'autor' });

// =============================
// NOTIFICAÇÕES
// =============================

Notificacao.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });
User.hasMany(Notificacao, { foreignKey: 'usuario_id', as: 'notificacoes' });
