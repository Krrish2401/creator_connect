# Creator Connect Frontend

A React frontend demonstrating multiple state management approaches (Context API & Redux) with email service, picture upload, and real-time chat functionality.

## ✨ Features

- 💬 **Real-time Chat**: WebSocket-based instant messaging
  - Live user list
  - Message history
  - Connection status
  - Username customization
  
- 📧 **Email Service**: Send emails with validation and history tracking

- 📷 **Picture Upload & Gallery**: Upload images with metadata
  - **Two implementations**: Context API version AND Redux version
  - Side-by-side comparison for learning purposes
  
- 🎯 **State Management Showcase**: 
  - Context API for Email & Chat
  - Redux Toolkit for Picture Upload
  - Demonstrates both approaches in one app

- 🎨 **Beautiful UI**: Modern, responsive design with smooth animations
- 🔄 **Real-time Status**: Live feedback for all operations

## 🚀 Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Context API** - State management (Email, Upload, Chat)
- **Redux Toolkit** - Alternative state management (Upload)
- **WebSocket API** - Real-time communication
- **Axios** - HTTP client
- **Bun** - Runtime & package manager

## 🏃 Getting Started

### Install Dependencies

```bash
cd frontend
bun install
```

### Run Development Server

```bash
bun run dev
```

Server will start on `http://localhost:3001`

Make sure the backend is running on port 3000!

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── EmailForm.tsx         # Email form component
│   │   ├── EmailHistory.tsx      # Email history display
│   │   ├── PictureUpload.tsx     # Upload (Context API)
│   │   ├── PictureGallery.tsx    # Gallery (Context API)
│   │   ├── PictureUploadRedux.tsx # Upload (Redux)
│   │   ├── PictureGalleryRedux.tsx # Gallery (Redux)
│   │   └── Chat.tsx              # Real-time chat
│   ├── context/
│   │   ├── EmailContext.tsx      # Email state management
│   │   ├── UploadContext.tsx     # Upload state (Context API)
│   │   └── ChatContext.tsx       # Chat & WebSocket state
│   ├── redux/
│   │   ├── store.ts              # Redux store
│   │   ├── hooks.ts              # Typed hooks
│   │   └── slices/
│   │       └── uploadSlice.ts    # Upload Redux slice
│   ├── api/
│   │   └── axios.ts              # HTTP client config
│   └── App.tsx                   # Main app component
├── index.tsx                     # Entry point
├── index.html                    # HTML template + styles
├── server.ts                     # Dev server with bundling
├── package.json
└── tsconfig.json
```

## 🎨 State Management Approaches

### Context API Implementation

Used for **Email** and **Chat** features:

1. **Context Creation**: Define context with TypeScript types
2. **Provider Component**: Wraps app and manages state
3. **Custom Hook**: `useEmail()`, `useChat()` for consuming context
4. **Benefits**: Simple, built-in, no dependencies

Example from ChatContext:
```typescript
const { messages, sendMessage, isConnected } = useChat();
```

### Redux Toolkit Implementation

Used for **Picture Upload** feature:

1. **Slice Creation**: Define state, reducers, and async thunks
2. **Store Configuration**: Combine slices
3. **Typed Hooks**: `useAppDispatch`, `useAppSelector`
4. **Benefits**: Scalable, DevTools, time-travel debugging

Example from PictureUploadRedux:
```typescript
const dispatch = useAppDispatch();
dispatch(uploadPicture({ file, title, description }));
```

### Side-by-Side Comparison

The Picture Upload feature is implemented TWICE to demonstrate both approaches:
- **Left column**: Context API version
- **Right column**: Redux version  
- Both work identically, different implementations!

## 💬 Chat Feature

### WebSocket Connection

The chat uses the browser's native WebSocket API:

```typescript
const ws = new WebSocket('ws://localhost:3000/api/chat');
```

### Features:
- ✅ Real-time message delivery
- ✅ Online users list  
- ✅ Message history (last 100 messages)
- ✅ Connection status indicator
- ✅ Auto-scroll to new messages
- ✅ Custom username support

### Testing Chat:

1. Open `http://localhost:3001`
2. Enter a username
3. Open another tab/window
4. Enter a different username
5. Chat between the tabs!

## 🖼️ Picture Upload

Upload images with title and description. Features:
- Image preview before upload
- File size and type validation
- Gallery view with all uploads
- Metadata display (filename, size, upload time)
- Implemented twice (Context API vs Redux)

## 📧 Email Service

Send emails through the backend SMTP service:
- Form validation
- Success/error status
- Email history tracking  
- Timestamp logging

## 📝 Scripts

```bash
bun run dev      # Start dev server with auto-reload
bun run build    # Build for production
```

## 🔌 API Integration

The frontend connects to the backend API:

- **REST API**: `http://localhost:3000/api/*` for email and upload
- **WebSocket**: `ws://localhost:3000/api/chat` for real-time chat

Ensure the backend server is running before starting the frontend!

## 🎓 Learning Resources

This project demonstrates:
- ✅ React functional components with hooks
- ✅ TypeScript for type safety  
- ✅ Context API for simple state management
- ✅ Redux Toolkit for scalable state management
- ✅ WebSocket for real-time features
- ✅ Form handling and validation
- ✅ File uploads with preview
- ✅ HTTP requests with Axios

Perfect for learning modern React patterns!

## 📄 License

MIT
