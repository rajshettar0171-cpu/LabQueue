# Quick Start Guide - TrainQueue

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
cd g:/LabQueue/trainqueue
npm install
```

### Step 2: Setup Environment
```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your database URL
# Minimum required:
DATABASE_URL="postgresql://user:password@localhost:5432/trainqueue"
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

### Step 3: Setup Database
```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed database with sample data
npx prisma db seed
```

This creates:
- **Admin user:** `admin@trainqueue.local` / `admin123`
- **Student user:** `student@trainqueue.local` / `student123`
- **3 GPU workstations** ready to use

### Step 4: Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Step 5: Login and Test
1. Login as admin or student
2. Book a workstation from the dashboard
3. View queue status
4. Create a project
5. Check session history

## 📦 What's Included

✅ **Authentication** - Register, login, role-based access  
✅ **Workstation Management** - Book, queue, release  
✅ **Project Tracking** - Create and manage ML projects  
✅ **Session History** - View past sessions, export to PDF  
✅ **Admin Panel** - Manage workstations (admin only)  
✅ **Real-time Updates** - Auto-refresh every 5-10 seconds  

## 🎯 Next Steps

### Deploy to Vercel
1. Push code to GitHub
2. Import repo in Vercel
3. Add environment variables
4. Deploy!

### Setup Pusher (Optional - for real-time)
1. Create account at [pusher.com](https://pusher.com)
2. Add Pusher credentials to `.env`
3. Real-time queue updates will work automatically

### Production Checklist
- [ ] Change default passwords
- [ ] Setup production database (Vercel Postgres/Supabase)
- [ ] Add real email service for notifications
- [ ] Configure backup strategy
- [ ] Setup monitoring (Sentry)

## 🐛 Troubleshooting

**Database Connection Failed:**
```bash
# Check your DATABASE_URL is correct
# Try pinging the database
npx prisma db pull
```

**Build Errors:**
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

**Type Errors:**
```bash
# Regenerate Prisma client
npx prisma generate
```

## 📖 Learn More

- [README.md](./README.md) - Full documentation
- [Prisma Schema](./prisma/schema.prisma) - Database structure
- [API Routes](./app/api/) - Backend endpoints

---

**Need Help?** Check the README or create an issue on GitHub.
