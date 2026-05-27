# Trackly

A modern time tracking and project management application built with React and TypeScript. Trackly helps teams manage projects, track time, and monitor productivity with an intuitive interface and real-time notifications.

## Tech Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- TailwindCSS
- Shadcn/ui (Radix UI components)
- React Router DOM
- TanStack Query
- React Hook Form
- Zod (validation)
- Recharts (data visualization)
- Axios

**Backend:**
- Node.js
- Express
- PostgreSQL
- JWT Authentication
- Web Push Notifications

**Development Tools:**
- ESLint
- Vitest
- React Testing Library
- Bun/NPM

## Installation

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- npm or bun package manager

### Frontend Setup

1. Clone the repository:

```bash
git clone https://github.com/yourusername/trackly.git
cd trackly
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

### Backend Setup

1. Navigate to the server directory:

```bash
cd server
```

2. Install server dependencies:

```bash
npm install
```

3. Configure environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials and other configuration.

4. Run database migrations:

```bash
node scripts/run_migration.js
```

5. Start the server:

```bash
npm start
```

## Usage

### Development

Run the frontend development server:

```bash
npm run dev
```

Run tests:

```bash
npm test
```

Watch mode for tests:

```bash
npm run test:watch
```

### Production

Build the application:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build in development mode
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode

## Project Structure

```
trackly/
├── public/                 # Static assets
│   ├── favicon.ico
│   ├── service-worker.js
│   └── trackly-logo.svg
├── server/                 # Backend application
│   ├── config/            # Database configuration
│   ├── middleware/        # Express middleware
│   ├── migrations/        # Database migrations
│   ├── routes/            # API routes
│   ├── scripts/           # Utility scripts
│   └── utils/             # Helper functions
├── src/                   # Frontend source code
│   ├── components/        # React components
│   │   ├── ui/           # Shadcn/ui components
│   │   └── ...           # Custom components
│   ├── App.tsx           # Main application component
│   └── App.css           # Global styles
├── package.json
└── vite.config.ts
```

## Features

- **Time Tracking**: Track time spent on projects and tasks
- **Project Management**: Create and manage multiple projects
- **User Management**: Team member management and permissions
- **Timesheets**: View and export timesheet data
- **Notifications**: Real-time push notifications
- **Dashboard**: Visual analytics and statistics
- **Dark Mode**: Built-in theme switching
- **Responsive Design**: Mobile-friendly interface
- **Data Export**: Export timesheet data to Excel

## API Routes

- `/api/auth` - Authentication endpoints
- `/api/users` - User management
- `/api/projects` - Project operations
- `/api/timesheets` - Timesheet tracking
- `/api/notifications` - Notification management
- `/api/push` - Push notification subscriptions
- `/api/userProjects` - User-project associations

## License

MIT License
