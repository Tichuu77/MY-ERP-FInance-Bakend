const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

let transporter = null;

if (process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

module.exports = class EmailSender {
  constructor(subject, html) {
    this.subject = subject;
    this.html = html;
  }

  static get isConfigured() {
    return Boolean(transporter);
  }

  async sendTo(recipient) {
    if (!EmailSender.isConfigured) {
      throw new Error('Email provider is not configured.');
    }

    if (!recipient) throw new Error('Recipient is required');
    if (!this.subject) throw new Error('Subject is required');
    if (!this.html) throw new Error('HTML content is required');

    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: recipient,
      subject: this.subject,
      html: this.html,
    };

    try {
      return await transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  static async sendPasswordResetEmail(email, otp) {
    if (!EmailSender.isConfigured) {
      throw new Error('Email provider is not configured.');
    }

    const subject = 'Reset your password';
    const templatePath = path.join(__dirname, '../templates/passwordReset.html');
    let html = fs.readFileSync(templatePath, 'utf8');

    // Replace all ${otp} placeholders
    html = html.replace(/\$\{otp\}/g, otp);

    return new this(subject, html).sendTo(email);
  }
};
