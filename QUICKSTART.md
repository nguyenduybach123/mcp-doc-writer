# Quick Start Guide

## Setup in 5 Minutes

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your Notion credentials
# Get them from: https://www.notion.so/my-integrations
```

### 3. Start Database
```bash
docker-compose up -d
```

### 4. Initialize Database
```bash
pnpm prisma:generate
pnpm prisma:migrate
```

### 5. Start Development
```bash
pnpm dev
```

Visit:
- Frontend: http://localhost:4200
- Backend API: http://localhost:3000/api
- Prisma Studio: Run `pnpm prisma:studio`

## Getting Notion Credentials

1. Go to https://www.notion.so/my-integrations
2. Click "New integration"
3. Give it a name (e.g., "MCP Doc Writer")
4. Select capabilities:
   - ✅ Read content
   - ✅ Update content
   - ✅ Insert content
5. Copy the "Internal Integration Token"
6. For OAuth:
   - Set OAuth Domain and Redirect URLs
   - Copy Client ID and Client Secret
   - Use these in your .env file

## Common Commands

```bash
# Development
pnpm dev              # Start both apps
pnpm dev:backend      # Start backend only
pnpm dev:frontend     # Start frontend only

# Database
pnpm prisma:studio    # Open database GUI
pnpm prisma:migrate   # Create new migration

# Build
pnpm build            # Build all apps

# Test
pnpm test             # Run all tests
```

## Troubleshooting

### Port Already in Use
```bash
# Change ports in .env
PORT=3001  # for backend
# Update NEXT_PUBLIC_API_URL accordingly
```

### Database Connection Error
```bash
# Ensure PostgreSQL is running
docker-compose ps

# Check connection string in .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mcp_doc_writer"
```

### Prisma Client Not Found
```bash
# Regenerate Prisma client
pnpm prisma:generate
```

## Next Steps

1. **Connect Notion**: Login and authenticate with Notion OAuth
2. **Create Templates**: Define document templates in the dashboard
3. **Generate Docs**: Use templates to generate documentation
4. **Try MCP Tools**: Test MCP actions via the MCP Tools page

## Project Structure Overview

```
apps/
  backend/       → NestJS API + MCP Server
  frontend/      → Next.js UI
libs/
  types/         → Shared TypeScript types
  schemas/       → Zod validation schemas
  utils/         → Shared utilities
prisma/          → Database schema
tools/           → MCP configuration
```

For detailed documentation, see [README.md](./README.md)
