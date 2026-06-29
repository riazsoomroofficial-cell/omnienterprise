import { Logger } from '../utils/logger';

const logger = new Logger('EmailService');

interface EmailOptions {
  to: string;
  subject: string;
  body: string;
  html?: string;
  attachments?: Array<{ filename: string; content: Buffer }>;
}

export class EmailService {
  private from: string;
  private smtpHost: string;
  private smtpPort: number;

  constructor() {
    this.from = process.env.EMAIL_FROM || 'noreply@omnienterprise.com';
    this.smtpHost = process.env.SMTP_HOST || 'localhost';
    this.smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      // In production, use nodemailer or SendGrid
      logger.info('Email sent', {
        to: options.to,
        subject: options.subject,
        host: this.smtpHost,
      });

      // Placeholder: In production integrate with:
      // - SendGrid: @sendgrid/mail
      // - AWS SES: @aws-sdk/client-ses
      // - Nodemailer: nodemailer

      console.log(`[EMAIL] To: ${options.to}`);
      console.log(`[EMAIL] Subject: ${options.subject}`);
      console.log(`[EMAIL] Body: ${options.body.substring(0, 100)}...`);

      return true;
    } catch (error: any) {
      logger.error('Email failed', error);
      return false;
    }
  }

  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: 'Welcome to OmniEnterprise!',
      body: `Hi ${name},\n\nWelcome to OmniEnterprise! Your account has been created successfully.\n\nGet started by logging in at https://app.omnienterprise.com\n\nBest regards,\nThe OmniEnterprise Team`,
      html: `<h1>Welcome ${name}!</h1><p>Your OmniEnterprise account is ready.</p>`,
    });
  }

  async sendPasswordReset(email: string, resetToken: string): Promise<void> {
    const resetUrl = `https://app.omnienterprise.com/reset-password?token=${resetToken}`;
    await this.sendEmail({
      to: email,
      subject: 'Password Reset Request',
      body: `Click the link to reset your password: ${resetUrl}\n\nThis link expires in 1 hour.`,
    });
  }

  async sendInvoice(email: string, invoiceData: any): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: `Invoice #${invoiceData.invoiceNumber} from OmniEnterprise`,
      body: `Your invoice #${invoiceData.invoiceNumber} for $${invoiceData.total} is attached.`,
    });
  }

  async sendLowStockAlert(adminEmails: string[], productName: string, currentStock: number): Promise<void> {
    for (const email of adminEmails) {
      await this.sendEmail({
        to: email,
        subject: `Low Stock Alert: ${productName}`,
        body: `Product "${productName}" is low on stock. Current quantity: ${currentStock}. Please reorder.`,
      });
    }
  }
}