require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendUserCreationEmail(to, plainPassword) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const html = `
    <p>Hello,</p>
    <p>Your account has been created. Use the following credentials to login:</p>
    <ul>
      <li><strong>Email:</strong> ${to}</li>
      <li><strong>Password:</strong> ${plainPassword}</li>
    </ul>
    <p>Please change your password after the first login.</p>
  `;
  await transporter.sendMail({
    from,
    to,
    subject: "Your account has been created",
    html,
  });
}

module.exports = { sendUserCreationEmail };
