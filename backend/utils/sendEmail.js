/**
 * Email utility — currently logs to console in development.
 * To enable real emails: install nodemailer or @sendgrid/mail and
 * fill in your credentials in .env.
 *
 * ENV vars needed (add to .env):
 *   EMAIL_FROM=noreply@bitespeed.com
 *   SENDGRID_API_KEY=SG.xxxxxxxx          (if using SendGrid)
 *   SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS  (if using SMTP)
 */

const sendEmail = async ({ to, subject, html, text }) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('\n📧 [DEV EMAIL]');
    console.log('  To     :', to);
    console.log('  Subject:', subject);
    console.log('  Body   :', text || '(HTML only)');
    console.log('────────────────────────────────\n');
    return;
  }

  // ── SendGrid example ──────────────────────────────────────────────────────
  // const sgMail = require('@sendgrid/mail');
  // sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  // await sgMail.send({ to, from: process.env.EMAIL_FROM, subject, html, text });

  // ── Nodemailer example ────────────────────────────────────────────────────
  // const nodemailer = require('nodemailer');
  // const transporter = nodemailer.createTransport({
  //   host: process.env.SMTP_HOST,
  //   port: parseInt(process.env.SMTP_PORT),
  //   auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  // });
  // await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html, text });
};

// ─── Pre-built templates ──────────────────────────────────────────────────────

const sendOrderConfirmation = (user, order) =>
  sendEmail({
    to: user.email,
    subject: `BiteSpeed — Order ${order.orderNumber} Confirmed 🍔`,
    text: `Hi ${user.name},\n\nYour order ${order.orderNumber} has been placed successfully!\nTotal: $${order.pricing.total.toFixed(2)}\n\nTrack it at: ${process.env.CLIENT_URL}/orders/${order._id}/track\n\nThanks for ordering with BiteSpeed!`,
    html: `<h2>Order Confirmed!</h2><p>Hi ${user.name},</p><p>Your order <strong>${order.orderNumber}</strong> is confirmed.</p><p><strong>Total: $${order.pricing.total.toFixed(2)}</strong></p>`,
  });

const sendPasswordReset = (user, resetURL) =>
  sendEmail({
    to: user.email,
    subject: 'BiteSpeed — Reset Your Password',
    text: `Hi ${user.name},\n\nReset your password here (valid 10 minutes):\n${resetURL}\n\nIf you didn't request this, please ignore this email.`,
    html: `<h2>Reset Password</h2><p>Hi ${user.name},</p><a href="${resetURL}">Click here to reset your password</a><p>Valid for 10 minutes.</p>`,
  });

const sendWelcomeEmail = (user) =>
  sendEmail({
    to: user.email,
    subject: 'Welcome to BiteSpeed! 🎉',
    text: `Hi ${user.name},\n\nWelcome to BiteSpeed! Use code WELCOME20 for 20% off your first order.\n\nOrder now: ${process.env.CLIENT_URL}/menu`,
    html: `<h2>Welcome to BiteSpeed! 🍔</h2><p>Hi ${user.name},</p><p>Use code <strong>WELCOME20</strong> for 20% off your first order!</p>`,
  });

module.exports = { sendEmail, sendOrderConfirmation, sendPasswordReset, sendWelcomeEmail };
