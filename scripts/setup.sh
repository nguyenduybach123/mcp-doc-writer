#!/bin/bash

echo "🚀 Starting MCP Doc Writer Setup..."

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Please install it first:"
    echo "npm install -g pnpm"
    exit 1
fi

echo "📦 Installing dependencies..."
pnpm install

echo "🐳 Starting Docker containers..."
docker-compose up -d

echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

echo "🗃️ Setting up database..."
pnpm prisma:generate
pnpm prisma:migrate

echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Copy .env.example to .env and fill in your Notion API credentials"
echo "2. Run 'pnpm dev' to start both backend and frontend"
echo "3. Visit http://localhost:4200 to see the app"
echo ""
echo "📚 Backend API: http://localhost:3000/api"
echo "🎨 Frontend: http://localhost:4200"
