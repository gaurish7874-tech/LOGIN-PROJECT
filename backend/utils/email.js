import '../config/loadEnv.js';
import nodemailer from 'nodemailer';

const getEmailCredentials = () => {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_APP_PASSWORD?.trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\s/g, '');

  if (!user || !pass || pass === 'replace-with-gmail-app-password') {
    throw new Error(
      "Missing EMAIL_USER or EMAIL_APP_PASSWORD in backend/.env. Gmail SMTP requires a 16-character App Password, not your normal Gmail password."
    );
  }

  if (pass.length !== 16) {
    throw new Error(
      "EMAIL_APP_PASSWORD must be a 16-character Gmail App Password. Regular Gmail passwords are rejected by Gmail SMTP."
    );
  }

  return { user, pass };
};

const createTransporter = () => {
  const { user, pass } = getEmailCredentials();

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass,
    },
  });
};

export const sendOtpEmail = async (to, otp) => {
  try {
    const { user } = getEmailCredentials();
    const transporter = createTransporter();

    const info = await transporter.sendMail({
      from: `"Login Verification" <${user}>`,
      to,
      subject: 'Your Login OTP',
      text: `Your login OTP is ${otp}. This OTP expires in 5 minutes.`,
      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 500px;
          margin: auto;
          padding: 30px;
          border: 1px solid #ddd;
          border-radius: 10px;
        ">
          <h2>Login Verification</h2>

          <p>Your OTP for login is:</p>

          <div style="
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 8px;
            margin: 25px 0;
          ">
            ${otp}
          </div>

          <p>This OTP will expire in <strong>5 minutes</strong>.</p>

          <p>
            If you did not request this OTP, you can safely ignore this email.
          </p>

          <hr />

          <p style="font-size: 12px; color: #777;">
            This is an automated email. Please do not reply.
          </p>
        </div>
      `,
    });

    console.log(`OTP email sent to ${to}`);
    console.log(`Message ID: ${info.messageId}`);

    return {
      delivered: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error('Failed to send OTP email:', error.message);

    return {
      delivered: false,
      error: error.message,
    };
  }
};
