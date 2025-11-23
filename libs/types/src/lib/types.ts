// User Types
export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Notion Types
export interface NotionWorkspace {
  id: string;
  userId: string;
  workspaceId: string;
  workspaceName?: string;
  workspaceIcon?: string;
  botId?: string;
  duplicatedTemplateId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotionToken {
  id: string;
  workspaceId: string;
  accessToken: string;
  tokenType: string;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotionPage {
  id: string;
  url: string;
  title: string;
  createdTime: string;
  lastEditedTime: string;
  properties: Record<string, any>;
  content?: NotionBlock[];
}

export interface NotionBlock {
  id: string;
  type: string;
  content: any;
}

export interface NotionDatabase {
  id: string;
  title: string;
  url: string;
  properties: Record<string, any>;
}

// Document Types
export interface DocumentTemplate {
  id: string;
  userId: string;
  name: string;
  description?: string;
  template: any;
  notionDbId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GeneratedDocument {
  id: string;
  userId: string;
  templateId: string;
  notionPageId?: string;
  notionPageUrl?: string;
  title: string;
  content?: any;
  status: DocumentStatus;
  errorMessage?: string;
  generatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  GENERATING = 'GENERATING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

// MCP Types
export interface MCPExecutionLog {
  id: string;
  documentId?: string;
  action: string;
  input?: any;
  output?: any;
  status: ExecutionStatus;
  errorMessage?: string;
  duration?: number;
  createdAt: Date;
}

export enum ExecutionStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: any;
}

export interface MCPToolCall {
  tool: string;
  arguments: Record<string, any>;
}

export interface MCPToolResult {
  success: boolean;
  data?: any;
  error?: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
