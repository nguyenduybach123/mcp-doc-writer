import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Client } from '@notionhq/client';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class NotionService {
  constructor(private readonly prisma: PrismaService) {}

  async getNotionClient(workspaceId: string): Promise<Client> {
    const workspace = await this.prisma.notionWorkspace.findUnique({
      where: { id: workspaceId },
      include: {
        notionTokens: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!workspace || !workspace.notionTokens.length) {
      throw new NotFoundException('Workspace or token not found');
    }

    const token = workspace.notionTokens[0];

    return new Client({
      auth: token.accessToken,
    });
  }

  async getWorkspaces(userId: string) {
    const workspaces = await this.prisma.notionWorkspace.findMany({
      where: { userId },
      include: {
        notionTokens: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return {
      success: true,
      data: workspaces,
    };
  }

  async listPages(workspaceId: string, databaseId?: string) {
    const notion = await this.getNotionClient(workspaceId);

    try {
      if (databaseId) {
        const response = await notion.databases.query({
          database_id: databaseId,
        });

        return {
          success: true,
          data: response.results,
        };
      } else {
        const response = await notion.search({
          filter: {
            property: 'object',
            value: 'page',
          },
        });

        return {
          success: true,
          data: response.results,
        };
      }
    } catch (error) {
      throw new BadRequestException(`Failed to list pages: ${error.message}`);
    }
  }

  async getPage(workspaceId: string, pageId: string) {
    const notion = await this.getNotionClient(workspaceId);

    try {
      const page = await notion.pages.retrieve({ page_id: pageId });
      const blocks = await notion.blocks.children.list({ block_id: pageId });

      return {
        success: true,
        data: {
          page,
          blocks: blocks.results,
        },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get page: ${error.message}`);
    }
  }

  async createPage(
    workspaceId: string,
    title: string,
    properties?: any,
    content?: any[],
    databaseId?: string,
    parentPageId?: string
  ) {
    const notion = await this.getNotionClient(workspaceId);

    try {
      const parent: any = databaseId
        ? { database_id: databaseId }
        : parentPageId
        ? { page_id: parentPageId }
        : { workspace: true };

      const pageProperties: any = {
        title: {
          title: [
            {
              text: {
                content: title,
              },
            },
          ],
        },
        ...properties,
      };

      const page = await notion.pages.create({
        parent,
        properties: pageProperties,
        children: content || [],
      });

      return {
        success: true,
        data: page,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to create page: ${error.message}`);
    }
  }

  async updatePage(workspaceId: string, pageId: string, properties?: any, content?: any[]) {
    const notion = await this.getNotionClient(workspaceId);

    try {
      let updatedPage = null;

      if (properties) {
        updatedPage = await notion.pages.update({
          page_id: pageId,
          properties,
        });
      }

      if (content && content.length > 0) {
        await notion.blocks.children.append({
          block_id: pageId,
          children: content,
        });
      }

      return {
        success: true,
        data: updatedPage || { pageId },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to update page: ${error.message}`);
    }
  }

  async listDatabases(workspaceId: string) {
    const notion = await this.getNotionClient(workspaceId);

    try {
      const response = await notion.search({
        filter: {
          property: 'object',
          value: 'database',
        },
      });

      return {
        success: true,
        data: response.results,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to list databases: ${error.message}`);
    }
  }

  async getDatabase(workspaceId: string, databaseId: string) {
    const notion = await this.getNotionClient(workspaceId);

    try {
      const database = await notion.databases.retrieve({
        database_id: databaseId,
      });

      return {
        success: true,
        data: database,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get database: ${error.message}`);
    }
  }
}
