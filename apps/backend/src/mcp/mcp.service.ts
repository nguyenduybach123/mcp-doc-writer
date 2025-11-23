import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { NotionService } from '../notion/notion.service';
import { DocumentsService } from '../documents/documents.service';

@Injectable()
export class McpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notionService: NotionService,
    private readonly documentsService: DocumentsService
  ) {}

  /**
   * Get all available MCP tools
   */
  getAvailableTools() {
    const tools = [
      {
        name: 'list_pages',
        description: 'List pages from a Notion workspace or database',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: { type: 'string', description: 'Workspace ID' },
            databaseId: { type: 'string', description: 'Optional database ID to filter pages' },
          },
          required: ['workspaceId'],
        },
      },
      {
        name: 'get_page',
        description: 'Get a specific Notion page with its content',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: { type: 'string', description: 'Workspace ID' },
            pageId: { type: 'string', description: 'Page ID' },
          },
          required: ['workspaceId', 'pageId'],
        },
      },
      {
        name: 'update_page',
        description: 'Update a Notion page properties or content',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: { type: 'string', description: 'Workspace ID' },
            pageId: { type: 'string', description: 'Page ID' },
            properties: { type: 'object', description: 'Page properties to update' },
            content: { type: 'array', description: 'Blocks to append to the page' },
          },
          required: ['workspaceId', 'pageId'],
        },
      },
      {
        name: 'create_page',
        description: 'Create a new Notion page',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: { type: 'string', description: 'Workspace ID' },
            title: { type: 'string', description: 'Page title' },
            databaseId: { type: 'string', description: 'Optional parent database ID' },
            parentPageId: { type: 'string', description: 'Optional parent page ID' },
            properties: { type: 'object', description: 'Page properties' },
            content: { type: 'array', description: 'Page content blocks' },
          },
          required: ['workspaceId', 'title'],
        },
      },
      {
        name: 'generate_doc_from_template',
        description: 'Generate a document from a template and create it in Notion',
        inputSchema: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'User ID' },
            templateId: { type: 'string', description: 'Template ID' },
            title: { type: 'string', description: 'Document title' },
            variables: { type: 'object', description: 'Template variables' },
          },
          required: ['userId', 'templateId', 'title'],
        },
      },
      {
        name: 'sync_notion_metadata',
        description: 'Sync Notion workspace metadata (databases, pages)',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: { type: 'string', description: 'Workspace ID' },
          },
          required: ['workspaceId'],
        },
      },
    ];

    return {
      success: true,
      data: tools,
    };
  }

  /**
   * Execute an MCP tool
   */
  async executeTool(toolName: string, args: any, userId?: string) {
    const startTime = Date.now();

    try {
      // Log execution start
      const log = await this.prisma.mCPExecutionLog.create({
        data: {
          action: toolName,
          input: args,
          status: 'RUNNING',
        },
      });

      let result: any;

      // Execute the tool
      switch (toolName) {
        case 'list_pages':
          result = await this.listPages(args);
          break;
        case 'get_page':
          result = await this.getPage(args);
          break;
        case 'update_page':
          result = await this.updatePage(args);
          break;
        case 'create_page':
          result = await this.createPage(args);
          break;
        case 'generate_doc_from_template':
          result = await this.generateDocFromTemplate(args);
          break;
        case 'sync_notion_metadata':
          result = await this.syncNotionMetadata(args);
          break;
        default:
          throw new BadRequestException(`Unknown tool: ${toolName}`);
      }

      // Log execution success
      const duration = Date.now() - startTime;
      await this.prisma.mCPExecutionLog.update({
        where: { id: log.id },
        data: {
          status: 'SUCCESS',
          output: result,
          duration,
        },
      });

      return {
        success: true,
        data: result,
        executionTime: duration,
      };
    } catch (error) {
      // Log execution failure
      const duration = Date.now() - startTime;
      await this.prisma.mCPExecutionLog.create({
        data: {
          action: toolName,
          input: args,
          status: 'FAILED',
          errorMessage: error.message,
          duration,
        },
      });

      throw error;
    }
  }

  /**
   * Get execution logs
   */
  async getExecutionLogs(page = 1, limit = 50) {
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      this.prisma.mCPExecutionLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.mCPExecutionLog.count(),
    ]);

    return {
      success: true,
      data: logs,
      total,
      page,
      limit,
      hasMore: skip + logs.length < total,
    };
  }

  // Tool implementations
  private async listPages(args: { workspaceId: string; databaseId?: string }) {
    return this.notionService.listPages(args.workspaceId, args.databaseId);
  }

  private async getPage(args: { workspaceId: string; pageId: string }) {
    return this.notionService.getPage(args.workspaceId, args.pageId);
  }

  private async updatePage(args: { workspaceId: string; pageId: string; properties?: any; content?: any[] }) {
    return this.notionService.updatePage(args.workspaceId, args.pageId, args.properties, args.content);
  }

  private async createPage(args: {
    workspaceId: string;
    title: string;
    databaseId?: string;
    parentPageId?: string;
    properties?: any;
    content?: any[];
  }) {
    return this.notionService.createPage(
      args.workspaceId,
      args.title,
      args.properties,
      args.content,
      args.databaseId,
      args.parentPageId
    );
  }

  private async generateDocFromTemplate(args: { userId: string; templateId: string; title: string; variables?: any }) {
    return this.documentsService.generateDocument(args.userId, {
      templateId: args.templateId,
      title: args.title,
      variables: args.variables,
    });
  }

  private async syncNotionMetadata(args: { workspaceId: string }) {
    // Get all databases and pages
    const [databases, pages] = await Promise.all([
      this.notionService.listDatabases(args.workspaceId),
      this.notionService.listPages(args.workspaceId),
    ]);

    return {
      success: true,
      data: {
        databases: databases.data,
        pages: pages.data,
        syncedAt: new Date(),
      },
    };
  }
}
