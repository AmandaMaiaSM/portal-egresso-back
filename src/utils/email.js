/**
 * Módulo de envio de e-mails (nodemailer + SMTP do Gmail).
 *
 * Configuração via .env:
 *   SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS,
 *   MAIL_FROM_NAME, MAIL_FROM
 *
 * Diferente do notificacaoService (best-effort), aqui o envio PROPAGA erro
 * quando falha, para o controller conseguir informar o usuário.
 */

const nodemailer = require('nodemailer');

// transporter é criado sob demanda (lazy) e reutilizado
let transporter = null;

function getTransporter() {

  if (transporter) return transporter;

  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS
  } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error(
      'Serviço de e-mail não configurado (defina SMTP_HOST, SMTP_USER e SMTP_PASS no .env)'
    );
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === 'true', // true para porta 465, false para 587 (STARTTLS)
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });

  return transporter;
}

// envia um e-mail simples em HTML
async function enviarEmail({ para, assunto, html }) {

  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  const nome = process.env.MAIL_FROM_NAME || 'Portal Egresso IEMA';

  try {
    await getTransporter().sendMail({
      from: `"${nome}" <${from}>`,
      to: para,
      subject: assunto,
      html
    });
  } catch (erro) {
    console.error('[email] falha ao enviar:', erro.message);
    throw new Error('Não foi possível enviar o e-mail. Tente novamente mais tarde.');
  }
}

// textos por finalidade do código
const TITULOS = {
  cadastro:     'Confirme seu cadastro',
  reset_senha:  'Redefinição de senha',
  troca_email:  'Confirmação de novo e-mail',
  troca_senha:  'Confirmação de troca de senha'
};

// template de e-mail com o código de verificação
function templateCodigo(finalidade, codigo) {

  const titulo = TITULOS[finalidade] || 'Código de verificação';

  return `
  <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; color: #1f2937;">
    <h2 style="color: #204181; margin-bottom: 8px;">${titulo}</h2>
    <p style="font-size: 14px; line-height: 1.5;">
      Use o código abaixo para continuar. Ele é válido por <strong>10 minutos</strong>.
    </p>
    <div style="font-size: 32px; font-weight: 700; letter-spacing: 8px; text-align: center;
                background: #E8EDF5; color: #204181; padding: 16px; border-radius: 10px; margin: 20px 0;">
      ${codigo}
    </div>
    <p style="font-size: 12px; color: #6b7280;">
      Se você não solicitou este código, ignore este e-mail.
    </p>
    <p style="font-size: 12px; color: #6b7280; margin-top: 24px;">Portal Egresso IEMA</p>
  </div>`;
}

// template de e-mail com as credenciais de primeiro acesso da empresa
function templateCredenciais({ nome, email, senha, loginUrl }) {

  return `
  <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; color: #1f2937;">
    <h2 style="color: #204181; margin-bottom: 8px;">Acesso ao Portal Egresso IEMA</h2>
    <p style="font-size: 14px; line-height: 1.5;">
      Olá${nome ? `, <strong>${nome}</strong>` : ''}! Sua conta de empresa foi criada.
      Use as credenciais abaixo para o primeiro acesso. Por segurança, você deverá
      cadastrar uma nova senha ao entrar.
    </p>
    <div style="background: #E8EDF5; border-radius: 10px; padding: 16px; margin: 20px 0; font-size: 15px;">
      <p style="margin: 4px 0;"><strong>Usuário (e-mail):</strong> ${email}</p>
      <p style="margin: 4px 0;"><strong>Senha temporária:</strong> ${senha}</p>
    </div>
    ${loginUrl ? `<p style="font-size:14px;"><a href="${loginUrl}" style="color:#204181;">Acessar o portal</a></p>` : ''}
    <p style="font-size: 12px; color: #6b7280; margin-top: 24px;">Portal Egresso IEMA</p>
  </div>`;
}

module.exports = {
  enviarEmail,
  templateCodigo,
  templateCredenciais
};
