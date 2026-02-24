import type { ChatMessage, ChatUser, ChatRoom } from '../types/chat.types';
import type { ServerWebSocket } from 'bun';

class ChatService {
    private rooms: Map<string, ChatMessage[]> = new Map();
    private users: Map<string, ChatUser> = new Map();
    private connections: Map<string, ServerWebSocket> = new Map();
    private userRooms: Map<string, Set<string>> = new Map();
    private readonly MAX_MESSAGES = 100;

    // Create a unique room ID for two users (order independent)
    createRoomId(userId1: string, userId2: string): string {
        const sorted = [userId1, userId2].sort();
        return `${sorted[0]}_${sorted[1]}`;
    }

    addMessage(message: ChatMessage): ChatMessage {
        const { roomId } = message;
        
        if (!this.rooms.has(roomId)) {
            this.rooms.set(roomId, []);
        }
        
        const roomMessages = this.rooms.get(roomId)!;
        roomMessages.push(message);
        
        // Keep only the last MAX_MESSAGES per room
        if (roomMessages.length > this.MAX_MESSAGES) {
            this.rooms.set(roomId, roomMessages.slice(-this.MAX_MESSAGES));
        }
        
        return message;
    }

    getRoomMessages(roomId: string): ChatMessage[] {
        return this.rooms.get(roomId) || [];
    }

    addUser(user: ChatUser, ws: ServerWebSocket): void {
        this.users.set(user.id, user);
        this.connections.set(user.id, ws);
        if (!this.userRooms.has(user.id)) {
            this.userRooms.set(user.id, new Set());
        }
    }

    removeUser(userId: string, ws: ServerWebSocket): ChatUser | undefined {
        const user = this.users.get(userId);
        
        // Only remove if this connection is the currently active one
        if (this.connections.get(userId) === ws) {
            this.users.delete(userId);
            this.connections.delete(userId);
            this.userRooms.delete(userId);
            return user;
        }
        return undefined;
    }

    getUser(userId: string): ChatUser | undefined {
        return this.users.get(userId);
    }

    getAllUsers(): ChatUser[] {
        return Array.from(this.users.values());
    }

    joinRoom(userId: string, roomId: string): void {
        if (!this.userRooms.has(userId)) {
            this.userRooms.set(userId, new Set());
        }
        this.userRooms.get(userId)!.add(roomId);
    }

    getUserRooms(userId: string): string[] {
        return Array.from(this.userRooms.get(userId) || []);
    }

    broadcastToRoom(roomId: string, message: any, excludeUserId?: string): void {
        const messageStr = JSON.stringify(message);
        
        // Get participants from roomId
        const participants = roomId.split('_');
        
        participants.forEach(userId => {
            if (userId !== excludeUserId) {
                const ws = this.connections.get(userId);
                if (ws) {
                    ws.send(messageStr);
                }
            }
        });
    }

    sendToUser(userId: string, message: any): void {
        const ws = this.connections.get(userId);
        if (ws) {
            ws.send(JSON.stringify(message));
        }
    }
}

export const chatService = new ChatService();
