// Envío de correos por SMTP. En desarrollo el servidor es Mailpit (bandeja en http://localhost:8025).
const nodemailer = require('nodemailer');
const { smtp } = require('../config/env');

async function enviar(para, asunto, texto) {
  if (!smtp.host) return; // sin servidor SMTP configurado (por ejemplo en las pruebas) no se envía
  const transporte = nodemailer.createTransport({ host: smtp.host, port: smtp.port, secure: false, ignoreTLS: true });
  await transporte.sendMail({ from: 'Rancho del Marisco <no-responder@rancho.test>', to: para, subject: asunto, text: texto });
}

module.exports = { enviar };
