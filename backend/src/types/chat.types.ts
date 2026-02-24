export interface ChatMessage {
    id: string;
    userId: string;
    username: string;
    message: string;
    timestamp: number;
    roomId: string;
}

export interface ChatUser {
    id: string;
    username: string;
}

export interface ChatResponse {
    success: boolean;
    error?: string;
}

export interface WSMessage {
    type: 'message' | 'user_joined' | 'user_left' | 'user_list' | 'history' | 'room_created' | 'active_rooms';
    payload?: any;
}

export interface ChatRoom {
    id: string;
    participants: string[];
    createdAt: number;
}
