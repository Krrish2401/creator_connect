import React, { createContext, useContext, useState, ReactNode } from 'react';

interface EmailData {
    to: string;
    subject: string;
    text: string;
}

interface EmailStatus {
    type: 'idle' | 'sending' | 'success' | 'error';
    message?: string;
}

interface EmailHistoryItem {
    id: string;
    email: EmailData;
    status: 'success' | 'error';
    timestamp: Date;
    message?: string;
}

interface EmailContextType {
    emailData: EmailData;
    setEmailData: (data: EmailData) => void;
    status: EmailStatus;
    history: EmailHistoryItem[];
    sendEmail: (email: EmailData) => Promise<void>;
    resetForm: () => void;
}

const EmailContext = createContext<EmailContextType | undefined>(undefined);

export const useEmail = () => {
    const context = useContext(EmailContext);
    if (!context) {
        throw new Error('useEmail must be used within EmailProvider');
    }
    return context;
};

interface EmailProviderProps {
    children: ReactNode;
}

export const EmailProvider: React.FC<EmailProviderProps> = ({ children }) => {
    const [emailData, setEmailData] = useState<EmailData>({
        to: '',
        subject: '',
        text: ''
    });

    const [status, setStatus] = useState<EmailStatus>({ type: 'idle' });
    const [history, setHistory] = useState<EmailHistoryItem[]>([]);

    const sendEmail = async (email: EmailData) => {
        setStatus({ type: 'sending', message: 'Sending email...' });

        try {
            const response = await fetch('http://localhost:3000/api/email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(email),
            });

            const result = await response.json();

            if (result.success) {
                const historyItem: EmailHistoryItem = {
                    id: Date.now().toString(),
                    email,
                    status: 'success',
                    timestamp: new Date(),
                    message: `Email sent successfully to ${email.to}`
                };

                setHistory(prev => [historyItem, ...prev]);
                setStatus({
                    type: 'success',
                    message: `Email sent successfully to ${email.to}! (ID: ${result.messageId})`
                });
            } else {
                const historyItem: EmailHistoryItem = {
                    id: Date.now().toString(),
                    email,
                    status: 'error',
                    timestamp: new Date(),
                    message: result.error || 'Failed to send email'
                };

                setHistory(prev => [historyItem, ...prev]);
                throw new Error(result.error || 'Failed to send email. Please try again.');
            }
        } catch (error) {
            setStatus({
                type: 'error',
                message: error instanceof Error ? error.message : 'Failed to send email'
            });
        }
    };

    const resetForm = () => {
        setEmailData({
            to: '',
            subject: '',
            text: ''
        });
        setStatus({ type: 'idle' });
    };

    const value: EmailContextType = {
        emailData,
        setEmailData,
        status,
        history,
        sendEmail,
        resetForm
    };

    return (
        <EmailContext.Provider value={value}>
            {children}
        </EmailContext.Provider>
    );
};
