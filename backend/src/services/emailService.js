import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

class EmailService {
  constructor() {
    this.transporter = null;
    this.initTransporter();
  }

  initTransporter() {
    if (!process.env.SMTP_HOST) {
      console.log('⚠ SMTP not configured, email sending disabled');
      return;
    }

    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });

    console.log('✓ Email service initialized');
  }

  async sendWelcomeEmail(email, name) {
    if (!this.transporter) return;

    try {
      await this.transporter.sendMail({
        from: process.env.FROM_EMAIL || '"ScreenCapture API" <noreply@screencapture.app>',
        to: email,
        subject: 'Welcome to ScreenCapture API!',
        html: `
          <h1>Welcome to ScreenCapture API, ${name || 'there'}!</h1>
          <p>Your account has been created successfully.</p>
          <p>You're currently on the <strong>Free Plan</strong> with 100 screenshots per month.</p>
          <p>Get started by visiting your <a href="${process.env.FRONTEND_URL}/dashboard">dashboard</a>.</p>
          <p>Need help? Check out our <a href="${process.env.FRONTEND_URL}/docs">documentation</a>.</p>
          <br>
          <p>Happy screenshotting!</p>
          <p>The ScreenCapture Team</p>
        `
      });

      console.log(`✓ Welcome email sent to ${email}`);
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }
  }

  async sendUpgradeEmail(email, name, tier) {
    if (!this.transporter) return;

    try {
      await this.transporter.sendMail({
        from: process.env.FROM_EMAIL || '"ScreenCapture API" <noreply@screencapture.app>',
        to: email,
        subject: `Upgraded to ${tier} Plan!`,
        html: `
          <h1>Thank you for upgrading, ${name || 'there'}!</h1>
          <p>Your subscription to the <strong>${tier.toUpperCase()} Plan</strong> is now active.</p>
          <p>Visit your <a href="${process.env.FRONTEND_URL}/dashboard">dashboard</a> to see your new limits.</p>
          <br>
          <p>Thank you for your support!</p>
          <p>The ScreenCapture Team</p>
        `
      });

      console.log(`✓ Upgrade email sent to ${email}`);
    } catch (error) {
      console.error('Failed to send upgrade email:', error);
    }
  }

  async sendUsageLimitEmail(email, name, percentage) {
    if (!this.transporter) return;

    try {
      await this.transporter.sendMail({
        from: process.env.FROM_EMAIL || '"ScreenCapture API" <noreply@screencapture.app>',
        to: email,
        subject: 'Usage Limit Warning',
        html: `
          <h1>Usage Limit Warning</h1>
          <p>Hi ${name || 'there'},</p>
          <p>You've used <strong>${percentage}%</strong> of your monthly screenshot limit.</p>
          <p>Consider <a href="${process.env.FRONTEND_URL}/pricing">upgrading your plan</a> to avoid interruptions.</p>
          <br>
          <p>The ScreenCapture Team</p>
        `
      });

      console.log(`✓ Usage warning email sent to ${email}`);
    } catch (error) {
      console.error('Failed to send usage warning email:', error);
    }
  }
}

export default new EmailService();
