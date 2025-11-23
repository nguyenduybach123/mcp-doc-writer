import { z } from 'zod';

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
});

// Document Template Schemas
export const createTemplateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  template: z.any(),
  notionDbId: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateTemplateSchema = createTemplateSchema.partial();

// Generate Document Schema
export const generateDocumentSchema = z.object({
  templateId: z.string().uuid('Invalid template ID'),
  title: z.string().min(1, 'Title is required'),
  variables: z.record(z.any()).optional(),
});

// MCP Tool Schemas
export const listPagesSchema = z.object({
  workspaceId: z.string(),
  databaseId: z.string().optional(),
  filter: z.any().optional(),
  pageSize: z.number().min(1).max(100).default(50),
});

export const getPageSchema = z.object({
  pageId: z.string(),
});

export const updatePageSchema = z.object({
  pageId: z.string(),
  properties: z.record(z.any()).optional(),
  content: z.array(z.any()).optional(),
});

export const createPageSchema = z.object({
  databaseId: z.string().optional(),
  parentPageId: z.string().optional(),
  title: z.string(),
  properties: z.record(z.any()).optional(),
  content: z.array(z.any()).optional(),
});

export const generateDocFromTemplateSchema = z.object({
  templateId: z.string().uuid(),
  title: z.string(),
  variables: z.record(z.any()).optional(),
});

export const syncNotionMetadataSchema = z.object({
  workspaceId: z.string(),
});

// Query Schemas
export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
});

export const searchSchema = z.object({
  query: z.string().optional(),
  ...paginationSchema.shape,
});

// Type exports
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type GenerateDocumentInput = z.infer<typeof generateDocumentSchema>;
export type ListPagesInput = z.infer<typeof listPagesSchema>;
export type GetPageInput = z.infer<typeof getPageSchema>;
export type UpdatePageInput = z.infer<typeof updatePageSchema>;
export type CreatePageInput = z.infer<typeof createPageSchema>;
export type GenerateDocFromTemplateInput = z.infer<typeof generateDocFromTemplateSchema>;
export type SyncNotionMetadataInput = z.infer<typeof syncNotionMetadataSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
