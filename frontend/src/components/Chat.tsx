import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';

export const Chat: React.FC = () => {
    const { messages, isConnected, currentUserId, targetUser, sendMessage, closeChat } = useChat();
    const [inputMessage, setInputMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputMessage.trim() && targetUser) {
            sendMessage(inputMessage);
            setInputMessage('');
        }
    };

    if (!targetUser) {
        return null;
    }

    return (
        <div className="chat-overlay" onClick={closeChat}>
            <div className="chat-window" onClick={(e) => e.stopPropagation()}>
                <div className="chat-header">
                    <div className="chat-title">
                        <span className="user-avatar">{targetUser.name[0].toUpperCase()}</span>
                        <span>{targetUser.name}</span>
                    </div>
                    <button className="close-chat-btn" onClick={closeChat}>✕</button>
                </div>

                <div className="chat-messages">
                    {messages.length === 0 && (
                        <div className="chat-empty">
                            <p>Start the conversation with {targetUser.name}</p>
                        </div>
                    )}
                    {messages.map(msg => (
                        <div
                            key={msg.id}
                            className={`chat-message ${msg.userId === currentUserId ? 'own-message' : 'other-message'}`}
                        >
                            <div className="message-content">{msg.message}</div>
                            <div className="message-time">
                                {new Date(msg.timestamp).toLocaleTimeString([], { 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                })}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="chat-input-form">
                    <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="chat-input"
                        disabled={!isConnected}
                        autoFocus
                    />
                    <button
                        type="submit"
                        className="chat-send-btn"
                        disabled={!isConnected || !inputMessage.trim()}
                    >
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
};
