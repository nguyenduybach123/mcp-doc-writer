# Setup Script for Windows
Write-Host "🚀 Starting MCP Doc Writer Setup..." -ForegroundColor Green

# Check if pnpm is installed
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ pnpm is not installed. Please install it first:" -ForegroundColor Red
    Write-Host "npm install -g pnpm" -ForegroundColor Yellow
    exit 1
}

Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
pnpm install

Write-Host "🐳 Starting Docker containers..." -ForegroundColor Cyan
docker-compose up -d

Write-Host "⏳ Waiting for PostgreSQL to be ready..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

Write-Host "🗃️ Setting up database..." -ForegroundColor Cyan
pnpm prisma:generate
pnpm prisma:migrate

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "🎯 Next steps:" -ForegroundColor Yellow
Write-Host "1. Copy .env.example to .env and fill in your Notion API credentials"
Write-Host "2. Run 'pnpm dev' to start both backend and frontend"
Write-Host "3. Visit http://localhost:4200 to see the app"
Write-Host ""
Write-Host "📚 Backend API: http://localhost:3000/api" -ForegroundColor Cyan
Write-Host "🎨 Frontend: http://localhost:4200" -ForegroundColor Cyan
