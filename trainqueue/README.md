# TrainQueue - Workstation Reservation & Training Management System

A modern, production-ready workstation management system for ML research labs. Built with Next.js 15, TypeScript, Prisma, and PostgreSQL.

## Features

✅ **Queue-Based Booking System** - First-come-first-serve workstation allocation  
✅ **Real-time Updates** - Live queue position updates via Pusher  
✅ **Authentication & Authorization** - Secure JWT-based auth with role-based access  
✅ **Session History & PDF Export** - Download session history as formatted PDFs  
✅ **Crash Prevention** - Comprehensive error handling and logging  
✅ **Audit Logging** - Complete audit trail of all user actions  
✅ **Vercel-Optimized** - Ready for serverless deployment  

## Tech Stack

- **Frontend:** Next.js 15 App Router, React 18, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes (Serverless Functions)
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** NextAuth.js
- **Real-time:** Pusher
- **PDF Generation:** jsPDF

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (local or cloud)
- Pusher account (for real-time features)

## Getting Started

### 1. Clone and Install

```bash
cd g:/LabQueue/trainqueue
npm install
```

### 2. Environment Setup

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Fill in the required environment variables:

```env
# Database  
DATABASE_URL="postgresql://user:password@localhost:5432/trainqueue"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-here"

# Pusher
NEXT_PUBLIC_PUSHER_KEY="your-pusher-key"
PUSHER_APP_ID="your-pusher-app-id"
PUSHER_SECRET="your-pusher-secret"
NEXT_PUBLIC_PUSHER_CLUSTER="your-cluster"
```

### 3. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed database
npx prisma db seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Database Providers

Choose one of these PostgreSQL providers:

### Option 1: Vercel Postgres (Recommended for Vercel deployment)
- Create database at [vercel.com/storage/postgres](https://vercel.com/storage/postgres)
- Copy connection string to `DATABASE_URL`

### Option 2: Supabase (Free tier available)
- Create project at [supabase.com](https://supabase.com)
- Get connection string from Project Settings → Database
- Use "Connection Pooling" URL for serverless

### Option 3: Neon (Serverless Postgres)
- Create database at [neon.tech](https://neon.tech)
- Copy connection string

### Option 4: Local PostgreSQL
```bash
# Install PostgreSQL locally
# Then create database:
createdb trainqueue
```

## Deployment

Detailed instructions: [VERCEL_DEPLOY.md](./VERCEL_DEPLOY.md)

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push code to GitHub
2. Import repository in Vercel
3. Add environment variables
4. Deploy!

The application will automatically:
- Build optimized production bundle
- Set up serverless functions for API routes
- Connect to your PostgreSQL database

### Environment Variables in Vercel

Add these in Vercel Dashboard → Settings → Environment Variables:
- `DATABASE_URL`
- `NEXTAUTH_URL` (your Vercel URL)
- `NEXTAUTH_SECRET`
- `NEXT_PUBLIC_PUSHER_KEY`
- `PUSHER_APP_ID`
- `PUSHER_SECRET`
- `NEXT_PUBLIC_PUSHER_CLUSTER`

## Project Structure

```
trainqueue/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── workstations/ # Workstation management
│   │   ├── queue/        # Booking queue
│   │   ├── projects/     # Project CRUD
│   │   └── history/      # Session history & PDF export
│   ├── login/            # Login page
│   └── dashboard/        # Main dashboard (TODO)
├── components/           # Reusable UI components
├── lib/                  # Utility functions
│   ├── db.ts            # Prisma client
│   ├── auth.ts          # NextAuth config
│   ├── error-handler.ts # Centralized error handling
│   ├── logger.ts        # Structured logging
│   ├── audit.ts         # Audit logging
│   ├── pusher.ts        # Real-time events
│   └── pdf-generator.ts # PDF export
├── prisma/
│   └── schema.prisma    # Database schema
└── types/               # TypeScript definitions
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/[...nextauth]` - Login/logout

### Workstations
- `GET /api/workstations` - List all workstations
- `POST /api/workstations` - Create workstation (Admin only)

### Queue
- `GET /api/queue` - Get queue status
- `POST /api/queue` - Request workstation booking
- `POST /api/queue/[id]/release` - Release workstation

### Projects
- `GET /api/projects` - List user's projects
- `POST /api/projects` - Create new project

### History
- `GET /api/history` - Get session history
- `GET /api/history/export` - Download PDF report

## Security Features

- ✅ **Authentication:** JWT-based session management
- ✅ **Authorization:** Role-based access control (RBAC)
- ✅ **Input Validation:** Zod schemas on all API endpoints
- ✅ **Error Handling:** Graceful error handling with proper status codes
- ✅ **Audit Logging:** All critical actions logged to database
- ✅ **Security Headers:** HSTS, CSP, X-Frame-Options, etc.
- ✅ **Password Hashing:** bcrypt with salt rounds

## Troubleshooting

### Database Connection Issues
```bash
# Test connection
npx prisma db pull
```

### Build Errors
```bash
# Clear cache and reinstall
rm -rf .next node_modules
npm install
npm run build
```

### Real-time Not Working
- Verify Pusher credentials in `.env`
- Check Pusher dashboard for connection logs

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
