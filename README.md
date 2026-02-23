# Creator Connect - Full Stack Email Service

A full-stack email service application with React frontend and Bun backend.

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
│   │   │   └── email.service.ts    # Email service logic
│   │   ├── types/
│   │   │   └── email.types.ts      # TypeScript types
│   │   └── examples/
│   │       └── email.example.ts    # Test example
│   ├── index.ts                     # Backend API server
│   ├── .env                         # Environment variables
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── EmailForm.tsx        # Email form component
    │   │   └── EmailHistory.tsx     # Email history display
    │   ├── context/
    │   │   └── EmailContext.tsx     # React Context for state
    │   └── App.tsx                  # Main app component
    ├── index.tsx                    # Entry point
    ├── index.html                   # HTML template
    ├── server.ts                    # Dev server
    └── package.json
```

## 🛠️ API Endpoints

### Backend (Port 3000)

- **POST `/api/email`** - Send an email
  ```json
  {
    "to": "recipient@example.com",
    "subject": "Subject",
    "text": "Message content"
  }
  ```

- **GET `/api/health`** - Health check

## 🎨 Frontend Features

- ✨ **React Context API** - Global state management using `useContext`
- 📧 **Email Form** - Send emails with validation
- 📊 **Email History** - Track sent emails with timestamps
- 🎯 **Real-time Status** - Live feedback on email operations
- 🎨 **Modern UI** - Beautiful gradient design with animations

## 🔧 Backend Features

- ⚡ **Bun Runtime** - Fast JavaScript runtime
- 📧 **Nodemailer** - Email sending with SMTP
- 🌐 **CORS Enabled** - Cross-origin resource sharing
- 🔒 **Type Safe** - Full TypeScript support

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
