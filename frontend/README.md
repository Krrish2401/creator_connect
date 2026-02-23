# Email Service Frontend Demo

A simple React frontend demonstrating useContext for state management with an email service.

## Features

- ✨ **React Context API**: Demonstrates useContext for global state management
- 📧 **Email Form**: Interactive form for sending emails
- 📊 **Email History**: Track sent emails with success/error status
- 🎨 **Beautiful UI**: Modern, responsive design with smooth animations
- 🔄 **Real-time Status**: Live feedback for email sending operations

## Tech Stack

- React 18
- TypeScript
- Bun (Runtime & Package Manager)

## Getting Started

### Install Dependencies

```bash
cd frontend
bun install
```

### Run Development Server

```bash
bun run dev
```

Then open `index.html` in your browser.

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── EmailForm.tsx      # Email form component
│   │   └── EmailHistory.tsx   # Email history display
│   ├── context/
│   │   └── EmailContext.tsx   # Email context & provider
│   └── App.tsx                # Main app component
├── index.tsx                  # Entry point
├── index.html                 # HTML template
├── package.json
└── tsconfig.json
```

## useContext Implementation

The app demonstrates React's Context API for state management:

1. **EmailContext**: Provides global state for email data, status, and history
2. **EmailProvider**: Wraps the app and provides context to all children
3. **useEmail Hook**: Custom hook for consuming the email context

### Key Features of the Context:

- Email form data management
- Send/receive status tracking
- Email history with success/error states
- Form validation and reset functionality

## Demo Mode

The current implementation simulates API calls with a 2-second delay and random success/failure (70% success rate) for demonstration purposes.

To connect to the actual backend:

1. Update the `sendEmail` function in `EmailContext.tsx`
2. Replace the simulation with actual API call:

```typescript
const response = await fetch('http://localhost:3000/api/email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(email)
});
```

## License

MIT
