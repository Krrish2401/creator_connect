import React, { createContext, useContext, useEffect, useState, useRef } from 'react';

interface ChatMessage {
    id: string;
    userId: string;
    username: string;
    message: string;
    timestamp: number;
    roomId: string;
}

interface Conversation {
    roomId: string;
    targetUserId: string;
    targetUsername: string;
    lastMessage: ChatMessage | null;
    unreadCount: number;
    messages: ChatMessage[];
}

interface ChatContextType {
    messages: ChatMessage[];
    isConnected: boolean;
    currentUserId: string;
    currentUsername: string;
    currentRoomId: string | null;
    targetUser: { id: string; name: string } | null;
    conversations: Map<string, Conversation>;
    totalUnreadCount: number;
    isInboxOpen: boolean;
    sendMessage: (message: string) => void;
    setUsername: (username: string) => void;
    openChatWith: (targetUserId: string, targetUsername: string) => void;
    closeChat: () => void;
    openInbox: () => void;
    closeInbox: () => void;
    markConversationAsRead: (roomId: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [currentUserId] = useState(() => {
        const stored = sessionStorage.getItem('chat_user_id');
        if (stored) return stored;
        const newId = crypto.randomUUID();
        sessionStorage.setItem('chat_user_id', newId);
        return newId;
    });
    const [currentUsername, setCurrentUsername] = useState(() => {
        return sessionStorage.getItem('chat_username') || '';
    });
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [targetUser, setTargetUser] = useState<{ id: string; name: string } | null>(null);
    const [conversations, setConversations] = useState<Map<string, Conversation>>(new Map());
    const [totalUnreadCount, setTotalUnreadCount] = useState(0);
    const [isInboxOpen, setIsInboxOpen] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        // Connect to WebSocket
        const ws = new WebSocket('ws://localhost:3000/api/chat');
        wsRef.current = ws;

        ws.onopen = () => {
            console.log('✅ Connected to chat server');
            setIsConnected(true);

            // Send join message
            const username = currentUsername || `User${currentUserId.slice(0, 4)}`;
            ws.send(JSON.stringify({
                type: 'join',
                userId: currentUserId,
                username: username
            }));
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                switch (data.type) {
                    case 'room_history':
                        if (data.payload.roomId === currentRoomId) {
                            setMessages(data.payload.messages);
                        }
                        // Update conversation with history
                        updateConversationMessages(data.payload.roomId, data.payload.messages);
                        break;

                    case 'message':
                        const msg = data.payload;

                        // Update current messages if in the same room
                        if (msg.roomId === currentRoomId) {
                            setMessages(prev => [...prev, msg]);
                        }

                        // Update conversation
                        updateConversationWithNewMessage(msg);
                        break;

                    case 'error':
                        console.error('Chat error:', data.payload.error);
                        break;
                }
            } catch (error) {
                console.error('Failed to parse message:', error);
            }
        };

        ws.onclose = () => {
            console.log('❌ Disconnected from chat server');
            setIsConnected(false);
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        return () => {
            ws.close();
        };
    }, [currentUserId, currentUsername, currentRoomId]);

    // Helper function to update conversation messages
    const updateConversationMessages = (roomId: string, messages: ChatMessage[]) => {
        setConversations(prev => {
            const newConversations = new Map(prev);
            const existing = newConversations.get(roomId);

            if (existing) {
                existing.messages = messages;
                if (messages.length > 0) {
                    existing.lastMessage = messages[messages.length - 1];
                }
            }

            return newConversations;
        });
    };

    // Helper function to update conversation with new message
    const updateConversationWithNewMessage = (msg: ChatMessage) => {
        setConversations(prev => {
            const newConversations = new Map(prev);
            const existing = newConversations.get(msg.roomId);

            if (existing) {
                // Add message to conversation
                existing.messages.push(msg);
                existing.lastMessage = msg;

                // Increment unread if not current room and not from current user
                if (msg.roomId !== currentRoomId && msg.userId !== currentUserId) {
                    existing.unreadCount++;
                }
            } else {
                // Create new conversation
                const participants = msg.roomId.split('_');
                const otherUserId = participants.find(id => id !== currentUserId);

                if (otherUserId) {
                    newConversations.set(msg.roomId, {
                        roomId: msg.roomId,
                        targetUserId: otherUserId,
                        targetUsername: msg.username,
                        lastMessage: msg,
                        unreadCount: msg.userId !== currentUserId ? 1 : 0,
                        messages: [msg]
                    });
                }
            }

            return newConversations;
        });
    };

    // Update total unread count when conversations change
    useEffect(() => {
        let total = 0;
        conversations.forEach(conv => {
            total += conv.unreadCount;
        });
        setTotalUnreadCount(total);
    }, [conversations]);

    const sendMessage = (message: string) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && message.trim() && targetUser) {
            wsRef.current.send(JSON.stringify({
                type: 'message',
                userId: currentUserId,
                targetUserId: targetUser.id,
                message: message.trim()
            }));
        }
    };

    const openChatWith = (targetUserId: string, targetUsername: string) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            setTargetUser({ id: targetUserId, name: targetUsername });

            // Create room ID (order independent)
            const sorted = [currentUserId, targetUserId].sort();
            const roomId = `${sorted[0]}_${sorted[1]}`;
            setCurrentRoomId(roomId);

            // Create or update conversation
            setConversations(prev => {
                const newConversations = new Map(prev);
                if (!newConversations.has(roomId)) {
                    newConversations.set(roomId, {
                        roomId,
                        targetUserId,
                        targetUsername,
                        lastMessage: null,
                        unreadCount: 0,
                        messages: []
                    });
                }
                return newConversations;
            });

            // Mark as read when opening
            markConversationAsRead(roomId);

            // Close inbox when opening a chat
            setIsInboxOpen(false);

            // Join the room
            wsRef.current.send(JSON.stringify({
                type: 'join_room',
                userId: currentUserId,
                targetUserId: targetUserId
            }));
        }
    };

    const closeChat = () => {
        setCurrentRoomId(null);
        setTargetUser(null);
        setMessages([]);
    };

    const openInbox = () => {
        setIsInboxOpen(true);
        closeChat();
    };

    const closeInbox = () => {
        setIsInboxOpen(false);
    };

    const markConversationAsRead = (roomId: string) => {
        setConversations(prev => {
            const newConversations = new Map(prev);
            const conv = newConversations.get(roomId);
            if (conv) {
                conv.unreadCount = 0;
            }
            return newConversations;
        });
    };

    const handleSetUsername = (username: string) => {
        setCurrentUsername(username);
        sessionStorage.setItem('chat_username', username);
    };

    return (
        <ChatContext.Provider
            value={{
                messages,
                isConnected,
                currentUserId,
                currentUsername,
                currentRoomId,
                targetUser,
                conversations,
                totalUnreadCount,
                isInboxOpen,
                sendMessage,
                setUsername: handleSetUsername,
                openChatWith,
                closeChat,
                openInbox,
                closeInbox,
                markConversationAsRead
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
};
