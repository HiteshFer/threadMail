// const nodemailer = require('nodemailer');
// require('dotenv').config();

// const transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST,
//   port: Number(process.env.SMTP_PORT || 587),
//   secure: process.env.SMTP_SECURE === 'true',
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS
//   }
// });

// module.exports = transporter;
const nodemailer = require('nodemailer');
require('dotenv').config();

let transporterPromise;

async function getTransporter() {
  if (transporterPromise) return transporterPromise;

  if (process.env.SMTP_HOST) {
    transporterPromise = Promise.resolve(
      nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      })
    );
  } else {
    // Fallback: Ethereal test account so project runs without SMTP config
    transporterPromise = (async () => {
      const account = await nodemailer.createTestAccount();
      console.log('Using Ethereal test account:', account.user);
      console.log('Preview URL base: https://ethereal.email');
      return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: account.user, pass: account.pass }
      });
    })();
  }
  return transporterPromise;
}

async function sendMail(options) {
  const transporter = await getTransporter();
  const info = await transporter.sendMail(options);
  const preview = nodemailer.getTestMessageUrl(info);
  if (preview) console.log('Preview URL:', preview);
  return info;
}

module.exports = { sendMail };