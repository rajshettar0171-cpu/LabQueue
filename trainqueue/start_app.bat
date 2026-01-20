@echo off
echo ==========================================
echo   🚂 TrainQueue - Setup & Start Script
echo ==========================================

echo.
echo [1/5] 📦 Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/5] 🔄 Generating Prisma Client...
call npx prisma generate
if %errorlevel% neq 0 (
    echo ❌ Failed to generate Prisma Client.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/5] 🗄️ Setting up Database...
echo (Ensure PostgreSQL is running and credentials in .env are correct)
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo ❌ Database migration failed. 
    echo Please check your .env file and ensure PostgreSQL is running.
    echo Connection string used:
    type .env
    pause
    exit /b %errorlevel%
)

echo.
echo [4/5] 🌱 Seeding Database...
call npx prisma db seed
if %errorlevel% neq 0 (
    echo ⚠️ Seeding failed (might already be seeded). Continuing...
)

echo.
echo [5/5] 🚀 Starting Development Server...
echo.
echo ------------------------------------------
echo   Open http://localhost:3000 in your browser
echo ------------------------------------------
echo.
call npm run dev
