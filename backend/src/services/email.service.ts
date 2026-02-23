import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { emailConfig, emailDefaults } from '../config/email.config';
import type { EmailOptions, EmailResponse } from '../types/email.types';

class EmailService {
    private transporter: Transporter;

    constructor() {
        this.transporter = nodemailer.createTransport(emailConfig);
    }

    async sendEmail(options: EmailOptions): Promise<EmailResponse> {
        try {
            const mailOptions = {
                from: options.from || emailDefaults.from,
                to: options.to,
                subject: options.subject,
                text: options.text,
            };

            const info = await this.transporter.sendMail(mailOptions);

            return {
                success: true,
                messageId: info.messageId
            };
        } catch (error) {
            console.error('Email sending failed:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    async verifyConnection(): Promise<boolean> {
        try {
            await this.transporter.verify();
            console.log('SMTP connection verified successfully');
            return true;
        } catch (error) {
            console.error('SMTP connection verification failed:', error);
            return false;
        }
    }
}

export const emailService = new EmailService();
