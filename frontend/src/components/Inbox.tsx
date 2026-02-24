import React from 'react';
import { useChat } from '../context/ChatContext';

export const Inbox: React.FC = () => {
    const { conversations, isInboxOpen, closeInbox, openChatWith, currentUserId } = useChat();

    if (!isInboxOpen) {
        return null;
    }

    const conversationList = Array.from(conversations.values())
        .sort((a, b) => {
            const aTime = a.lastMessage?.timestamp || 0;
            const bTime = b.lastMessage?.timestamp || 0;
            return bTime - aTime; // Most recent first
        });

    return (
        <div className="inbox-overlay" onClick={closeInbox}>
            <div className="inbox-window" onClick={(e) => e.stopPropagation()}>
                <div className="inbox-header">
                    <h2>💬 Inbox</h2>
                    <button className="close-inbox-btn" onClick={closeInbox}>✕</button>
                </div>

                <div className="inbox-content">
                    {conversationList.length === 0 ? (
                        <div className="inbox-empty">
                            <p>No conversations yet</p>
                            <p className="inbox-empty-hint">Click the message button on any picture to start chatting</p>
                        </div>
                    ) : (
                        <div className="conversation-list">
                            {conversationList.map(conv => (
                                <div
                                    key={conv.roomId}
                                    className="conversation-item"
                                    onClick={() => openChatWith(conv.targetUserId, conv.targetUsername)}
                                >
                                    <div className="conversation-avatar">
                                        {conv.targetUsername[0]?.toUpperCase() || '?'}
                                    </div>
                                    <div className="conversation-details">
                                        <div className="conversation-header">
                                            <span className="conversation-name">{conv.targetUsername}</span>
                                            {conv.lastMessage && (
                                                <span className="conversation-time">
                                                    {formatTimestamp(conv.lastMessage.timestamp)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="conversation-preview">
                                            {conv.lastMessage ? (
                                                <>
                                                    {conv.lastMessage.userId === currentUserId && (
                                                        <span className="you-prefix">You: </span>
                                                    )}
                                                    <span className={conv.unreadCount > 0 ? 'unread-message' : ''}>
                                                        {conv.lastMessage.message}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="no-messages">No messages yet</span>
                                            )}
                                        </div>
                                    </div>
                                    {conv.unreadCount > 0 && (
                                        <div className="unread-badge">{conv.unreadCount}</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

function formatTimestamp(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    
    return new Date(timestamp).toLocaleDateString();
}
