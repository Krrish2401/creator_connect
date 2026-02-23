import React, { useState } from 'react';
import { useEmail } from '../context/EmailContext';

export const EmailForm: React.FC = () => {
    const { emailData, setEmailData, status, sendEmail, resetForm } = useEmail();

    const [formData, setFormData] = useState({
        to: '',
        subject: '',
        text: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        setEmailData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await sendEmail(formData);
        setFormData({
            to: '',
            subject: '',
            text: ''
        });
    };

    const isFormValid = formData.to && formData.subject && formData.text;
    const isSending = status.type === 'sending';

    return (
        <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="to">Recipient Email *</label>
                <input
                    type="email"
                    id="to"
                    name="to"
                    value={formData.to}
                    onChange={handleChange}
                    placeholder="recipient@example.com"
                    required
                    disabled={isSending}
                />
            </div>

            <div className="form-group">
                <label htmlFor="subject">Subject *</label>
                <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Enter email subject"
                    required
                    disabled={isSending}
                />
            </div>

            <div className="form-group">
                <label htmlFor="text">Message *</label>
                <textarea
                    id="text"
                    name="text"
                    value={formData.text}
                    onChange={handleChange}
                    placeholder="Enter your message here..."
                    required
                    disabled={isSending}
                />
            </div>

            <button
                type="submit"
                disabled={!isFormValid || isSending}
            >
                {isSending ? 'Sending...' : 'Send Email'}
            </button>

            {status.type !== 'idle' && status.message && (
                <div className={`status ${status.type}`}>
                    <h3>{status.type === 'success' ? 'Success!' : status.type === 'error' ? 'Error' : 'Info'}</h3>
                    <p>{status.message}</p>
                </div>
            )}
        </form>
    );
};
