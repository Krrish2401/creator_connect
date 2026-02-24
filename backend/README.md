# Backend - Creator Connect

Backend API server built with Bun, providing email service, file upload, and real-time chat functionality.

## 🚀 Quick Start

### Install dependencies:

```bash
bun install
```

### Configure environment:

Create a `.env` file in the backend directory:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
```

### Run the server:

```bash
bun run start
```

Or for development with auto-reload:

```bash
bun run dev
```

Server will start on `http://localhost:3000`

## 📡 API Endpoints

### REST API

#### Email Service
- **POST `/api/email`** - Send an email
  ```json
  {
    "to": "recipient@example.com",
    "subject": "Subject",
    "text": "Message content"
  }
  ```

#### File Upload
- **POST `/api/upload`** - Upload a picture with metadata
  - FormData with `picture`, `title`, and `description`
  
- **GET `/api/images`** - Get all uploaded images metadata

- **GET `/uploads/:filename`** - Serve uploaded file

#### Health Check
- **GET `/api/health`** - Server health status

### WebSocket

#### Real-time Chat
- **WS `/api/chat`** - WebSocket connection for real-time messaging

**Client → Server Messages:**

Join chat:
```json
{
  "type": "join",
  "userId": "unique-user-id",
  "username": "DisplayName"
}
```

Send message:
```json
{
  "type": "message",
  "userId": "unique-user-id",
  "message": "Hello everyone!"
}
```

**Server → Client Messages:**

Message history:
```json
{
  "type": "history",
  "payload": [/* array of messages */]
}
```

New message broadcast:
```json
{
  "type": "message",
  "payload": {
    "id": "message-uuid",
    "userId": "user-uuid",
    "username": "DisplayName",
    "message": "Hello!",
    "timestamp": 1234567890
  }
}
```

User joined:
```json
{
  "type": "user_joined",
  "payload": { "userId": "uuid", "username": "Name" }
}
```

User left:
```json
{
  "type": "user_left",
  "payload": { "userId": "uuid", "username": "Name" }
}
```

Active users list:
```json
{
  "type": "user_list",
  "payload": [
    { "id": "uuid", "username": "Name" }
  ]
}
```

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── email.config.ts      # Email SMTP configuration
│   ├── services/
│   │   ├── email.service.ts     # Email sending service
│   │   ├── upload.service.ts    # File upload service
│   │   └── chat.service.ts      # Chat/WebSocket service
│   ├── types/
│   │   ├── email.types.ts       # Email TypeScript types
│   │   ├── upload.types.ts      # Upload TypeScript types
│   │   └── chat.types.ts        # Chat TypeScript types
│   └── examples/
│       └── email.example.ts     # Email service test example
├── uploads/                      # Uploaded files directory
│   └── metadata.json            # Upload metadata storage
├── index.ts                      # Main server file
├── .env                          # Environment variables
└── package.json
```

## 🔧 Features

- **Bun Runtime** - Fast JavaScript runtime with built-in TypeScript support
- **Email Service** - SMTP email sending with Nodemailer
- **File Upload** - Multipart form data handling with metadata storage
- **Real-time Chat** - WebSocket server for instant messaging
- **CORS Enabled** - Cross-origin resource sharing for frontend integration
- **Type Safety** - Full TypeScript support
- **In-Memory Storage** - Chat messages (last 100) and active user tracking

## 🧩 Services

### EmailService
Handles email sending via SMTP using Nodemailer.

### UploadService
Manages file uploads, stores files in `uploads/` directory, maintains metadata in JSON.

### ChatService
Manages WebSocket connections, stores chat messages, tracks online users, broadcasts messages.

## 📝 Scripts

```bash
bun run start    # Start the server
bun run dev      # Start with auto-reload
bun run build    # Build the project
```

## 🔌 WebSocket Implementation

The chat feature uses Bun's built-in WebSocket support. The server:
- Maintains active connections
- Stores last 100 messages in memory
- Tracks online users
- Broadcasts messages to all connected clients
- Handles user join/leave events

This project was created using `bun init` in bun v1.3.1. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
