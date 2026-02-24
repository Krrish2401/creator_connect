# Creator Connect - Full Stack Email Service & Real-time Chat

A full-stack application with React frontend and Bun backend featuring email service, picture upload, and real-time chat with WebSockets.

## 🚀 Quick Start

### Prerequisites
- Bun installed (`curl -fsSL https://bun.sh/install | bash`)
- Gmail account with App Password (for SMTP)

### Setup

1. **Configure Email Settings**: Edit `backend/.env` with your SMTP credentials:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
```

2. **Install Dependencies**:
```bash
# Backend
cd backend
bun install

# Frontend
cd ../frontend
bun install
```

3. **Run the Application**:

**Terminal 1 - Backend (Port 3000)**:
```bash
cd backend
bun run start
```

**Terminal 2 - Frontend (Port 3001)**:
```bash
cd frontend
bun run dev
```

4. **Open the App**: Navigate to `http://localhost:3001`

## 📋 Project Structure

```
creator-connect/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── email.config.ts     # Email configuration
│   │   ├── services/
│   │   │   ├── email.service.ts    # Email service logic
│   │   │   ├── upload.service.ts   # File upload service
│   │   │   └── chat.service.ts     # Chat/WebSocket service
│   │   ├── types/
│   │   │   ├── email.types.ts      # Email TypeScript types
│   │   │   ├── upload.types.ts     # Upload TypeScript types
│   │   │   └── chat.types.ts       # Chat TypeScript types
│   │   └── examples/
│   │       └── email.example.ts    # Test example
│   ├── uploads/                     # Uploaded files storage
│   ├── index.ts                     # Backend API server
│   ├── .env                         # Environment variables
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── EmailForm.tsx        # Email form component
    │   │   ├── EmailHistory.tsx     # Email history display
    │   │   ├── PictureUpload.tsx    # Picture upload (Context API)
    │   │   ├── PictureGallery.tsx   # Picture gallery (Context API)
    │   │   ├── PictureUploadRedux.tsx  # Picture upload (Redux)
    │   │   ├── PictureGalleryRedux.tsx # Picture gallery (Redux)
    │   │   └── Chat.tsx             # Real-time chat component
    │   ├── context/
    │   │   ├── EmailContext.tsx     # Email state (Context API)
    │   │   ├── UploadContext.tsx    # Upload state (Context API)
    │   │   └── ChatContext.tsx      # Chat/WebSocket state
    │   ├── redux/
    │   │   ├── store.ts             # Redux store configuration
    │   │   ├── hooks.ts             # Typed Redux hooks
    │   │   └── slices/
    │   │       └── uploadSlice.ts   # Upload Redux slice
    │   ├── api/
    │   │   └── axios.ts             # Axios HTTP client
    │   └── App.tsx                  # Main app component
    ├── index.tsx                    # Entry point
    ├── index.html                   # HTML template with styles
    ├── server.ts                    # Dev server with bundling
    └── package.json
```

## 🛠️ API Endpoints

### Backend (Port 3000)

#### REST Endpoints

- **POST `/api/email`** - Send an email
  ```json
  {
    "to": "recipient@example.com",
    "subject": "Subject",
    "text": "Message content"
  }
  ```

- **POST `/api/upload`** - Upload a picture
  ```
  FormData: 
    - picture: File
    - title: string
    - description: string
  ```

- **GET `/api/images`** - Get all uploaded images

- **GET `/uploads/:filename`** - Serve uploaded files

- **GET `/api/health`** - Health check

#### WebSocket Endpoint

- **WS `/api/chat`** - Real-time chat WebSocket connection
  
  **Client Messages:**
  ```json
  // Join chat
  { "type": "join", "userId": "uuid", "username": "YourName" }
  
  // Send message
  { "type": "message", "userId": "uuid", "message": "Hello!" }
  ```
  
  **Server Messages:**
  ```json
  // Chat history
- WebSocket - Real-time communication (built-in with Bun)

### Frontend
- React 18 - UI library
- TypeScript - Type safety
- Context API - State management (Email & Chat)
- Redux Toolkit - State management (Upload)
- WebSocket API - Real-time chat client
- Axios - HTTP cli
  // User joined
  { "type": "user_joined", "payload": { userId, username } }
  
  // User left
  { "type": "user_left", "payload": { userId, username } }
  
  // Active users list
  { "type": "user_list", "payload": [users] }
  ```

## 🎨 Frontend Features

- 💬 **Real-time Chat** - WebSocket-based instant messaging
  - Live user list showing who's online
  - Message history persistence
  - Auto-scroll to latest messages
  - Username customization
  - Connection status indicator

- ✨ **React Context API** - Global state management using `useContext`
- 🎯 **Redux Toolkit** - Alternative state management approach
- 📧 **Email Form** - Send emails with validation
- 📊 **Email History** - Track sent emails with timestamps
- 📷 **Picture Upload & Gallery** - Image upload with metadata (both Context API and Redux versions)
- 🎯 **Real-time Status** - Live feedback on operations
- 🎨 **Modern UI** - Beautiful gradient design with animations

## 🔧 Backend Features

- ⚡ **Bun Runtime** - Fast JavaScript runtime
- 🔌 **WebSocket Support** - Built-in WebSocket server for real-time chat
- 📧 **Nodemailer** - Email sending with SMTP
- 📁 **File Upload** - Multi-part form data handling
- 🌐 **CORS Enabled** - Cross-origin resource sharing
- 🔒 **Type Safe** - Full TypeScript support
- 💾 **In-Memory Storage** - Chat messages and file metadata

## 💬 Chat Feature Usage

1. Open `http://localhost:3001` in your browser
2. Enter a username to join the chat
3. Open another browser tab (or incognito window) with the same URL
4. Enter a different username
5. Start chatting between tabs in real-time!

### Chat Features:
- ✅ Real-time message delivery
- ✅ Online users list
- ✅ Message history (last 100 messages)
- ✅ Connection status indicator
- ✅ Auto-scroll to new messages
- ✅ Timestamp on all messages
- ✅ Visual distinction for own vs other messages

## 📝 Environment Variables

Configure these in `backend/.env`:

| Variable | Description | Example |
|----------|-------------|---------|
| SMTP_HOST | SMTP server host | smtp.gmail.com |
| SMTP_PORT | SMTP server port | 587 |
| SMTP_SECURE | Use TLS | false |
| SMTP_USER | Email username | your-email@gmail.com |
| SMTP_PASS | Email app password | xxxx xxxx xxxx xxxx |
| EMAIL_FROM | Default sender | noreply@example.com |

## 🧪 Testing

Test the backend email service:
```bash
cd backend
bun run test
```

## 🔑 Gmail App Password Setup

1. Enable 2-Factor Authentication in your Google Account
2. Go to Google Account > Security > 2-Step Verification > App passwords
3. Generate a new app password for "Mail"
4. Use this 16-character password in `SMTP_PASS`

## 📦 Tech Stack

### Backend
- Bun - JavaScript runtime
- TypeScript - Type safety
- Nodemailer - Email sending

### Frontend
- React 18 - UI library
- TypeScript - Type safety
- Context API - State management
- Bun - Build tool and runtime

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT
