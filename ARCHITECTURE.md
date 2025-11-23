# MCP Doc Writer - Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT / LLM TOOLS                             │
│                     (Claude, ChatGPT, Custom Tools)                      │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                                   │ HTTP/JSON-RPC
                                   │
┌──────────────────────────────────▼──────────────────────────────────────┐
│                         FRONTEND (Next.js 15)                            │
│                           Port: 4200                                     │
├──────────────────────────────────────────────────────────────────────────┤
│  ┌────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Login    │  │   Dashboard  │  │  Workspaces  │  │  Templates   │  │
│  └────────────┘  └──────────────┘  └──────────────┘  └──────────────┘  │
│  ┌────────────┐  ┌──────────────┐  ┌──────────────────────────────────┐│
│  │ Documents  │  │  MCP Tools   │  │  Shadcn UI Components           ││
│  └────────────┘  └──────────────┘  └──────────────────────────────────┘│
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                                   │ REST API
                                   │
┌──────────────────────────────────▼──────────────────────────────────────┐
│                      BACKEND (NestJS + MCP Server)                       │
│                           Port: 3000                                     │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                        App Module                                 │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │   │
│  │  │     Auth     │  │    Notion    │  │  Documents   │           │   │
│  │  │   Module     │  │    Module    │  │    Module    │           │   │
│  │  │              │  │              │  │              │           │   │
│  │  │ - JWT Auth   │  │ - OAuth 2.0  │  │ - Templates  │           │   │
│  │  │ - Register   │  │ - List Pages │  │ - Generate   │           │   │
│  │  │ - Login      │  │ - Create Page│  │ - Track Logs │           │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘           │   │
│  │                                                                    │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │   │
│  │  │     MCP      │  │   Database   │  │    Common    │           │   │
│  │  │   Module     │  │    Module    │  │    Module    │           │   │
│  │  │              │  │              │  │              │           │   │
│  │  │ - list_pages │  │ - Prisma     │  │ - Filters    │           │   │
│  │  │ - get_page   │  │ - Connection │  │ - Guards     │           │   │
│  │  │ - create_page│  │ - Migrations │  │ - Pipes      │           │   │
│  │  │ - update_page│  │              │  │              │           │   │
│  │  │ - generate   │  │              │  │              │           │   │
│  │  │ - sync       │  │              │  │              │           │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                           │
└─────────────┬─────────────────┬─────────────────┬────────────────────────┘
              │                 │                 │
              │                 │                 │
    ┌─────────▼──────┐  ┌──────▼─────┐  ┌───────▼────────┐
    │  PostgreSQL    │  │   Redis    │  │  Notion API    │
    │   Database     │  │ (optional) │  │                │
    │                │  │            │  │ - OAuth        │
    │ - Users        │  │ - Queue    │  │ - Pages API    │
    │ - Workspaces   │  │ - Cache    │  │ - Database API │
    │ - Tokens       │  │            │  │ - Blocks API   │
    │ - Templates    │  │            │  │                │
    │ - Documents    │  └────────────┘  └────────────────┘
    │ - Logs         │
    └────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                        SHARED LIBRARIES                                  │
├──────────────────┬──────────────────┬──────────────────┬────────────────┤
│     @types       │     @schemas     │     @utils       │  @interfaces   │
│                  │                  │                  │                │
│ - User           │ - Zod schemas    │ - cn()          │ - Contracts    │
│ - Workspace      │ - Validation     │ - formatDate()  │ - DTOs         │
│ - Document       │ - Input types    │ - retry()       │                │
│ - MCP types      │                  │ - debounce()    │                │
└──────────────────┴──────────────────┴──────────────────┴────────────────┘
```

## Data Flow

### 1. User Authentication Flow
```
User → Frontend → Backend Auth Module → Database
                       ↓
                   JWT Token
                       ↓
                  Store in LocalStorage
```

### 2. Notion OAuth Flow
```
User → Click "Connect Notion"
     → Backend generates OAuth URL
     → Redirect to Notion
     → User authorizes
     → Notion redirects with code
     → Backend exchanges code for token
     → Store token in Database
     → Link to workspace
```

### 3. Document Generation Flow
```
User → Select Template
     → Fill variables
     → Submit
     → Backend creates GeneratedDocument (status: PENDING)
     → Background job starts
     → Process template
     → Call LLM via MCP (optional)
     → Generate content
     → Create Notion page
     → Update status to COMPLETED
     → Log execution
```

### 4. MCP Tool Execution Flow
```
LLM/Client → POST /api/mcp/execute
           → MCP Service
           → Log execution (RUNNING)
           → Execute tool
           → Call Notion API
           → Return result
           → Log execution (SUCCESS/FAILED)
```

## Database Schema

```
┌─────────────┐     ┌──────────────────┐     ┌──────────────┐
│    User     │────<│ NotionWorkspace  │────<│ NotionToken  │
└─────────────┘     └──────────────────┘     └──────────────┘
       │                                              
       │ 1:N                                          
       │                                              
┌──────▼─────────────┐                               
│ DocumentTemplate   │                               
└────────────────────┘                               
       │                                              
       │ 1:N                                          
       │                                              
┌──────▼───────────────┐     ┌──────────────────┐   
│ GeneratedDocument    │────<│ MCPExecutionLog  │   
└──────────────────────┘     └──────────────────┘   
```

## MCP Tools Interface

```typescript
interface MCPTool {
  name: string;
  description: string;
  inputSchema: JSONSchema;
  execute: (args: any) => Promise<any>;
}

// Available tools:
- list_pages
- get_page
- update_page
- create_page
- generate_doc_from_template
- sync_notion_metadata
```

## Security Layers

1. **Authentication**: JWT tokens for API access
2. **Authorization**: User-scoped resources
3. **Validation**: Zod schemas for all inputs
4. **CORS**: Configured for frontend origin
5. **Environment**: Secrets in .env file
6. **Database**: Prisma ORM with prepared statements

## Deployment Architecture

```
┌──────────────────────────────────────────────┐
│              Load Balancer / CDN             │
└───────────────┬──────────────────────────────┘
                │
        ┌───────┴────────┐
        │                │
┌───────▼─────┐  ┌──────▼───────┐
│  Frontend   │  │   Backend    │
│  (Vercel/   │  │   (Railway/  │
│   Netlify)  │  │   Heroku)    │
└─────────────┘  └──────┬───────┘
                        │
                ┌───────┴────────┐
                │                │
        ┌───────▼─────┐  ┌──────▼───────┐
        │ PostgreSQL  │  │  Notion API  │
        │  (Managed)  │  │   (Cloud)    │
        └─────────────┘  └──────────────┘
```

---

This architecture provides:
- ✅ Scalability through microservice-style modules
- ✅ Type safety with shared libraries
- ✅ Separation of concerns
- ✅ Easy testing and maintenance
- ✅ Production-ready structure
