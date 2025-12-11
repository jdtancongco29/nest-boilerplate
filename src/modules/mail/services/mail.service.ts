import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';
import * as handlebars from 'handlebars';

export interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  context: Record<string, any>;
}

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private readonly templatesPath: string;

  constructor(private configService: ConfigService) {
    this.templatesPath = path.join(__dirname, '../templates');

    // Create nodemailer transporter
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('mail.host'),
      port: this.configService.get<number>('mail.port'),
      secure: this.configService.get<boolean>('mail.secure'),
      auth: {
        user: this.configService.get<string>('mail.user'),
        pass: this.configService.get<string>('mail.password'),
      },
    });
  }

  async sendMail(options: EmailOptions): Promise<void> {
    try {
      const html = await this.renderTemplate(options.template, options.context);

      await this.transporter.sendMail({
        from: this.configService.get<string>('mail.from'),
        to: options.to,
        subject: options.subject,
        html,
      });

      console.log(`Email sent successfully to ${options.to}`);
    } catch (error) {
      console.error('Failed to send email:', error);
      throw error;
    }
  }

  async sendWelcomeEmail(to: string, firstName: string): Promise<void> {
    await this.sendMail({
      to,
      subject: 'Welcome to Our Platform',
      template: 'welcome',
      context: {
        firstName,
        appName: this.configService.get<string>('app.name'),
        appUrl: this.configService.get<string>('app.url'),
      },
    });
  }

  async sendVerificationEmail(
    to: string,
    firstName: string,
    token: string,
  ): Promise<void> {
    const verificationUrl = `${this.configService.get<string>('app.url')}/auth/verify-email?token=${token}`;

    await this.sendMail({
      to,
      subject: 'Verify Your Email Address',
      template: 'verify-email',
      context: {
        firstName,
        verificationUrl,
        appName: this.configService.get<string>('app.name'),
      },
    });
  }

  async sendPasswordResetEmail(
    to: string,
    firstName: string,
    token: string,
  ): Promise<void> {
    const resetUrl = `${this.configService.get<string>('app.url')}/auth/reset-password?token=${token}`;

    await this.sendMail({
      to,
      subject: 'Password Reset Request',
      template: 'reset-password',
      context: {
        firstName,
        resetUrl,
        appName: this.configService.get<string>('app.name'),
      },
    });
  }

  async sendPasswordChangedEmail(
    to: string,
    firstName: string,
  ): Promise<void> {
    await this.sendMail({
      to,
      subject: 'Password Changed Successfully',
      template: 'password-changed',
      context: {
        firstName,
        appName: this.configService.get<string>('app.name'),
        supportEmail: this.configService.get<string>('mail.from'),
      },
    });
  }

  private async renderTemplate(
    templateName: string,
    context: Record<string, any>,
  ): Promise<string> {
    const templatePath = path.join(
      this.templatesPath,
      `${templateName}.hbs`,
    );

    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template ${templateName} not found`);
    }

    const templateContent = fs.readFileSync(templatePath, 'utf-8');
    const template = handlebars.compile(templateContent);

    return template(context);
  }
}
