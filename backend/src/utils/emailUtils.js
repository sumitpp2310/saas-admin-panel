const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `${process.env.EMAIL_USER}`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.messageId);
    return info;
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
};

const generateWelcomeEmail = (user, organization) => {
  return {
    to: user.email,
    subject: 'Welcome to SaaSify!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to SaaSify, ${user.firstName}!</h2>
        <p>Thank you for joining <strong>${organization.name}</strong> on our platform.</p>
        <p>Your account has been successfully created and you can now start managing your projects and team.</p>
        <div style="background-color: #f4f4f4; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3>Getting Started:</h3>
          <ul>
            <li>Complete your profile settings</li>
            <li>Invite team members</li>
            <li>Create your first project</li>
            <li>Explore dashboard analytics</li>
          </ul>
        </div>
        <p>If you have any questions, please don't hesitate to contact our support team.</p>
        <p>Best regards,<br>The SaaSify Team</p>
      </div>
    `
  };
};

const generateInvitationEmail = (inviter, organization, inviteLink) => {
  return {
    subject: `Invitation to join ${organization.name} on SaaSify`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">You're Invited!</h2>
        <p><strong>${inviter.firstName} ${inviter.lastName}</strong> has invited you to join <strong>${organization.name}</strong> on SaaSify.</p>
        <p>Click the button below to accept the invitation and get started:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${inviteLink}" style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Accept Invitation</a>
        </div>
        <p>This invitation will expire in 7 days.</p>
        <p>If you have any questions, please contact the person who invited you.</p>
        <p>Best regards,<br>The SaaSify Team</p>
      </div>
    `
  };
};

module.exports = {
  sendEmail,
  generateWelcomeEmail,
  generateInvitationEmail
};
