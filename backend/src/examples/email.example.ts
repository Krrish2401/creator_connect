import { emailService } from '../services/email.service.ts';

async function sendSimpleEmail() {
    const result = await emailService.sendEmail({
        to: 'krrish7k5@gmail.com',
        subject: 'Hello from NodeMailer',
        text: 'This is a simple text email.'
    });

    if (result.success) {
        console.log('Email sent successfully!', result.messageId);
    } else {
        console.error('Failed to send email:', result.error);
    }
}

async function init() {
    const isConnected = await emailService.verifyConnection();

    if (isConnected) {
        await sendSimpleEmail();
    } else {
        console.log('Please configure SMTP settings in .env file');
    }
}

init();
