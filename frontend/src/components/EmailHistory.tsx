import React from 'react';
import { useEmail } from '../context/EmailContext';

export const EmailHistory: React.FC = () => {
    const { history } = useEmail();

    if (history.length === 0) {
        return null;
    }

    return (
        <div className="history">
            <h2>Email History ({history.length})</h2>
            {history.map((item) => (
                <div key={item.id} className={`history-item ${item.status}`}>
                    <div>
                        <strong>To:</strong> {item.email.to}
                        <span className={`badge ${item.status}`}>
                            {item.status.toUpperCase()}
                        </span>
                    </div>
                    <div>
                        <strong>Subject:</strong> {item.email.subject}
                    </div>
                    <div>
                        <strong>Time:</strong> {item.timestamp.toLocaleTimeString()}
                    </div>
                </div>
            ))}
        </div>
    );
};
