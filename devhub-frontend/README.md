# DevHub Frontend

A beautiful, minimalistic React frontend for the DevHub API with modern UI design.

## Features

- 🔐 **Authentication**: User signup and login with JWT tokens
- 🔗 **GitHub Integration**: Connect and manage GitHub OAuth
- 📊 **Dashboard**: Real-time API status and integration management
- 🎨 **Modern UI**: Built with Tailwind CSS and Lucide React icons
- 📱 **Responsive**: Mobile-first design that works on all devices

## Tech Stack

- **React 19** with TypeScript
- **Tailwind CSS** for styling
- **Axios** for API calls
- **Lucide React** for icons
- **Vite** for build tooling

## Getting Started

### Prerequisites

- Node.js 18+ 
- Backend API running on `http://localhost:3000`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## API Integration

The frontend integrates with the following backend endpoints:

### Authentication
- `POST /api/v1/user/signup` - User registration
- `POST /api/v1/user/login` - User login

### Integrations
- `GET /api/v1/integrations/github/connect` - Connect GitHub OAuth
- `GET /api/v1/integrations/github/status` - Check GitHub connection status

### General
- `GET /api/v1/` - API health check

## Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.tsx    # Main dashboard
│   ├── LoginForm.tsx    # Login form
│   └── SignupForm.tsx   # Registration form
├── contexts/            # React contexts
│   └── AuthContext.tsx  # Authentication state
├── services/            # API services
│   └── api.ts          # API client and endpoints
└── App.tsx             # Main application component
```

## Features Overview

### Authentication Flow
1. **Signup**: Create new account with name, email, and password
2. **Login**: Authenticate with email and password
3. **Auto-login**: Automatic login after successful signup
4. **Persistent sessions**: JWT tokens stored in localStorage

### Dashboard Features
- **API Status**: Real-time backend connectivity check
- **GitHub Integration**: Connect and manage GitHub OAuth
- **User Information**: Display account details
- **Quick Actions**: Test API connections and integrations

### UI/UX Features
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Loading States**: Smooth loading indicators for all actions
- **Error Handling**: User-friendly error messages
- **Form Validation**: Client-side validation with visual feedback
- **Modern Animations**: Subtle transitions and hover effects

## Development

```bash
# Run linting
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Make sure your backend API is running on the expected port. The frontend is configured to connect to `http://localhost:3000` by default.

To change the API URL, update the `API_BASE_URL` in `src/services/api.ts`.