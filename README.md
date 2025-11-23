# MCP Doc Writer

A comprehensive monorepo project that combines **NestJS**, **Next.js**, **Nx**, **PostgreSQL**, and **Notion API** to provide an automated documentation generation system powered by the Model Context Protocol (MCP).

## 🚀 Overview

MCP Doc Writer is a full-stack application that allows users to:

- **Authenticate with Notion OAuth 2.0**
- **Read & write Notion pages** programmatically
- **Generate documentation automatically** using templates
- **Integrate with MCP Server** so LLM tools can trigger actions
- **Manage workspaces, templates, and documents** via a modern UI

## 📁 Project Structure

```
mcp-doc-writer/
├── apps/
│   ├── backend/               # NestJS Backend (MCP Server + REST API)
│   │   ├── src/
│   │   │   ├── app.module.ts
│   │   │   ├── main.ts
│   │   │   ├── auth/          # Authentication & Notion OAuth
│   │   │   ├── notion/        # Notion API integration
│   │   │   ├── documents/     # Document templates & generation
│   │   │   ├── mcp/           # MCP Server implementation
│   │   │   └── database/      # Prisma service
│   │   └── project.json
│   └── frontend/              # Next.js 15 Frontend (App Router)
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx       # Landing page
│       │   ├── login/         # Login page
│       │   └── dashboard/     # Dashboard & management UI
│       ├── components/
│       │   └── ui/            # Shadcn UI components
│       └── lib/               # Utilities
├── libs/
│   ├── types/                 # Shared TypeScript types
│   ├── schemas/               # Zod validation schemas
│   └── utils/                 # Shared utility functions
├── prisma/
│   └── schema.prisma          # Database schema
├── docker-compose.yml         # PostgreSQL + Redis
├── nx.json                    # Nx configuration
├── package.json
└── README.md
```

## 🛠️ Tech Stack

### Backend
- **NestJS** - Modern Node.js framework
- **Prisma ORM** - Type-safe database access
- **PostgreSQL** - Primary database
- **Passport OAuth2** - Notion authentication
- **MCP Server** - Model Context Protocol implementation
- **Zod** - Runtime validation
- **@notionhq/client** - Official Notion SDK

### Frontend
- **Next.js 15** - React framework with App Router
- **Shadcn/UI** - Beautiful UI components
- **TailwindCSS** - Utility-first styling
- **TanStack Query** - Server state management
- **React Hook Form + Zod** - Form validation

### Infrastructure
- **Nx** - Monorepo build system
- **Docker** - Containerization
- **Redis** (optional) - Job queue

## 📦 Installation

### Prerequisites
- Node.js 18+ and pnpm
- PostgreSQL (or use Docker)
- Notion account with API access

### 1. Clone and Install Dependencies

```bash
# Install dependencies
pnpm install
```

### 2. Setup Environment Variables

```bash
# Copy the example env file
cp .env.example .env

# Edit .env with your values
```

Required environment variables:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mcp_doc_writer?schema=public"

# Backend
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRATION=7d

# Notion OAuth (Get from https://www.notion.so/my-integrations)
NOTION_CLIENT_ID=your-notion-client-id
NOTION_CLIENT_SECRET=your-notion-client-secret
NOTION_REDIRECT_URI=http://localhost:3000/api/auth/notion/callback

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:4200

# MCP Server
MCP_SERVER_PORT=3001
MCP_SERVER_NAME=notion-doc-writer
```

### 3. Start PostgreSQL

Using Docker:

```bash
docker-compose up -d
```

Or use your local PostgreSQL instance.

### 4. Setup Database

```bash
# Generate Prisma client
pnpm prisma:generate

# Run migrations
pnpm prisma:migrate

# (Optional) Open Prisma Studio
pnpm prisma:studio
```

### 5. Start Development Servers

```bash
# Start both backend and frontend
pnpm dev

# Or start individually:
pnpm dev:backend   # Backend on http://localhost:3000
pnpm dev:frontend  # Frontend on http://localhost:4200
```

## 🎯 Features

### Backend Features

#### Authentication
- User registration & login with JWT
- Notion OAuth 2.0 integration
- Token management and refresh

#### Notion Integration
- List pages from workspace or database
- Get page content with blocks
- Create new pages
- Update page properties and content
- List and query databases
- Sync workspace metadata

#### MCP Server Tools

The backend implements the following MCP tools:

1. **list_pages** - List pages from a Notion workspace or database
2. **get_page** - Get a specific page with content
3. **update_page** - Update page properties or content
4. **create_page** - Create a new Notion page
5. **generate_doc_from_template** - Generate documentation from template
6. **sync_notion_metadata** - Sync workspace metadata

#### Document Management
- Create and manage templates
- Generate documents from templates
- Track generation status and logs
- Store execution history

### Frontend Features

#### Pages
- **Home** - Landing page with feature overview
- **Login/Register** - Authentication pages
- **Dashboard** - Overview with statistics
- **Workspaces** - Manage Notion connections
- **Templates** - Create and edit templates
- **Documents** - View generated documents
- **MCP Tools** - Debug and test MCP actions

#### UI Components
- Responsive design with Tailwind
- Shadcn UI components (Button, Input, Card, etc.)
- Form validation with React Hook Form + Zod
- Loading states and error handling

## 📚 API Endpoints

### Authentication
```
POST   /api/auth/register          # Register new user
POST   /api/auth/login             # Login user
GET    /api/auth/me                # Get current user
GET    /api/auth/notion/login      # Get Notion OAuth URL
GET    /api/auth/notion/callback   # Notion OAuth callback
```

### Notion
```
GET    /api/notion/workspaces      # List user's workspaces
GET    /api/notion/pages           # List pages
GET    /api/notion/pages/:id       # Get page details
POST   /api/notion/pages           # Create page
PUT    /api/notion/pages/:id       # Update page
GET    /api/notion/databases       # List databases
GET    /api/notion/databases/:id   # Get database
```

### Documents
```
GET    /api/documents/templates         # List templates
GET    /api/documents/templates/:id     # Get template
POST   /api/documents/templates         # Create template
PUT    /api/documents/templates/:id     # Update template
DELETE /api/documents/templates/:id     # Delete template
GET    /api/documents/generated         # List generated docs
GET    /api/documents/generated/:id     # Get generated doc
POST   /api/documents/generate          # Generate document
```

### MCP
```
GET    /api/mcp/tools              # List available tools
POST   /api/mcp/execute            # Execute MCP tool
GET    /api/mcp/logs               # Get execution logs
```

## 🗄️ Database Schema

The application uses the following models:

- **User** - Application users
- **NotionWorkspace** - Connected Notion workspaces
- **NotionToken** - OAuth tokens for Notion
- **DocumentTemplate** - Document generation templates
- **GeneratedDocument** - Generated document records
- **MCPExecutionLog** - MCP action execution logs

See `prisma/schema.prisma` for full schema definition.

## 🔧 Development

### Nx Commands

```bash
# Build all projects
nx run-many --target=build --all

# Test all projects
nx run-many --target=test --all

# Lint all projects
nx run-many --target=lint --all

# Build specific project
nx build backend
nx build frontend

# Serve specific project
nx serve backend
nx serve frontend
```

### Database Commands

```bash
# Generate Prisma client
pnpm prisma:generate

# Create migration
pnpm prisma:migrate

# Deploy migrations
pnpm prisma:deploy

# Open Prisma Studio
pnpm prisma:studio
```

## 🚢 Production Deployment

### Build for Production

```bash
# Build all apps
pnpm build

# Build specific app
nx build backend --configuration=production
nx build frontend --configuration=production
```

### Environment Setup

1. Set production environment variables
2. Setup production database
3. Run migrations: `pnpm prisma:deploy`
4. Build applications
5. Start with process manager (PM2, systemd, etc.)

### Docker Deployment

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Build and run backend
cd apps/backend
docker build -t mcp-backend .
docker run -p 3000:3000 mcp-backend

# Build and run frontend
cd apps/frontend
docker build -t mcp-frontend .
docker run -p 4200:4200 mcp-frontend
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests for specific project
nx test backend
nx test frontend

# Run tests in watch mode
nx test backend --watch
```

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using NestJS, Next.js, Nx, PostgreSQL, and Notion API
