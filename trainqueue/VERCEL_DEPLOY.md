# Deploying TrainQueue to Vercel

TrainQueue is fully optimized for Vercel deployment. Follow these steps to deploy your application in minutes.

## Prerequisites

1. **GitHub Account** - Push your code to a repository
2. **Vercel Account** - Sign up at [vercel.com](https://vercel.com)
3. **Database** - A PostgreSQL database accessible from the internet

## Step 1: Database Setup

You need a cloud-hosted PostgreSQL database. We recommend **Vercel Postgres** or **Neon** (Serverless).

### Option A: Vercel Postgres (Recommended)
1. Go to your Vercel Dashboard
2. Click "Storage" -> "Create Database" -> "Postgres"
3. Create a new database (e.g., `trainqueue-db`)
4. Save the connection details (specifically `POSTGRES_PRISMA_URL` or `DATABASE_URL`)

### Option B: Neon / Supabase
1. Create a project on [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com)
2. Get the connection string (ensure it supports transaction pooling if using Supabase on serverless)

## Step 2: Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/trainqueue.git
git push -u origin main
```

## Step 3: Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your `trainqueue` repository
3. **Configure Building:**
   - Framework Preset: `Next.js` (default)
   - Build Command: `next build` (default) - *Note: Our `package.json` handles prisma generation automatically in `postinstall` or Vercel handles it.*
   - Install Command: `npm install` (default)
   
4. **Environment Variables:**
   Copy these from your `.env` file (but use production values):
   
   | Variable | Value |
   |----------|-------|
   | `DATABASE_URL` | Your cloud database connection string |
   | `NEXTAUTH_URL` | `https://your-project-name.vercel.app` (Add this AFTER deployment if unknown, or use `VERCEL_URL` workaround) |
   | `NEXTAUTH_SECRET` | A long random string (generate with `openssl rand -base64 32`) |
   | `NEXT_PUBLIC_PUSHER_KEY` | Your Pusher Key (Optional if not using real-time yet) |
   | `PUSHER_APP_ID` | Your Pusher App ID |
   | `PUSHER_SECRET` | Your Pusher Secret |
   | `NEXT_PUBLIC_PUSHER_CLUSTER` | Your Pusher Cluster |

5. Click **Deploy**!

## Step 4: Post-Deployment Setup

Once deployed:

1. **Initialize Database:**
   Vercel usually runs migrations if you add `prisma migrate deploy` to your build command, but for now, you can run it locally connecting to the remote DB:
   
   ```bash
   # In your local terminal, temporarily set DATABASE_URL to your production URL
   export DATABASE_URL="postgresql://user:pass@production-host..."
   npx prisma migrate deploy
   ```
   
   *Or use Vercel's "Redeploy" with "Build Command" override: `npx prisma migrate deploy && next build` (Run once, then revert).*

2. **Seed Data:**
   You can manually create the admin user via SQL or run the seed script locally pointing to prod.

## Troubleshooting

- **500 Errors on Login:** Check `NEXTAUTH_SECRET` and `NEXTAUTH_URL` env vars.
- **Database Connection Errors:** Ensure your database allows connections from "Anywhere" (0.0.0.0/0) or whitelists Vercel IP ranges.
- **Build Fails on Prisma:** Ensure `postinstall` script `"prisma generate"` is in package.json (We included it!). 
