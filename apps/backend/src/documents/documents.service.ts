import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { NotionService } from '../notion/notion.service';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notionService: NotionService
  ) {}

  async getTemplates(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [templates, total] = await Promise.all([
      this.prisma.documentTemplate.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.documentTemplate.count({ where: { userId } }),
    ]);

    return {
      success: true,
      data: templates,
      total,
      page,
      limit,
      hasMore: skip + templates.length < total,
    };
  }

  async getTemplate(id: string, userId: string) {
    const template = await this.prisma.documentTemplate.findFirst({
      where: { id, userId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return {
      success: true,
      data: template,
    };
  }

  async createTemplate(userId: string, data: any) {
    const template = await this.prisma.documentTemplate.create({
      data: {
        userId,
        name: data.name,
        description: data.description,
        template: data.template || {},
        notionDbId: data.notionDbId,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });

    return {
      success: true,
      data: template,
    };
  }

  async updateTemplate(id: string, userId: string, data: any) {
    const existing = await this.prisma.documentTemplate.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundException('Template not found');
    }

    const template = await this.prisma.documentTemplate.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        template: data.template,
        notionDbId: data.notionDbId,
        isActive: data.isActive,
      },
    });

    return {
      success: true,
      data: template,
    };
  }

  async deleteTemplate(id: string, userId: string) {
    const existing = await this.prisma.documentTemplate.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundException('Template not found');
    }

    await this.prisma.documentTemplate.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Template deleted successfully',
    };
  }

  async getGeneratedDocs(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      this.prisma.generatedDocument.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          template: true,
        },
      }),
      this.prisma.generatedDocument.count({ where: { userId } }),
    ]);

    return {
      success: true,
      data: docs,
      total,
      page,
      limit,
      hasMore: skip + docs.length < total,
    };
  }

  async getGeneratedDoc(id: string, userId: string) {
    const doc = await this.prisma.generatedDocument.findFirst({
      where: { id, userId },
      include: {
        template: true,
        logs: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!doc) {
      throw new NotFoundException('Document not found');
    }

    return {
      success: true,
      data: doc,
    };
  }

  async generateDocument(userId: string, data: { templateId: string; title: string; variables?: any }) {
    // Get template
    const template = await this.prisma.documentTemplate.findFirst({
      where: { id: data.templateId, userId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    // Create document record
    const doc = await this.prisma.generatedDocument.create({
      data: {
        userId,
        templateId: template.id,
        title: data.title,
        content: {},
        status: 'GENERATING',
      },
    });

    // Process generation in background (simplified for now)
    this.processDocumentGeneration(doc.id, template, data.title, data.variables).catch((error) => {
      console.error('Document generation error:', error);
    });

    return {
      success: true,
      data: doc,
      message: 'Document generation started',
    };
  }

  private async processDocumentGeneration(docId: string, template: any, title: string, variables?: any) {
    try {
      // Update status
      await this.prisma.generatedDocument.update({
        where: { id: docId },
        data: { status: 'GENERATING' },
      });

      // TODO: Implement actual document generation logic
      // This would involve:
      // 1. Processing the template
      // 2. Calling LLM via MCP
      // 3. Generating content
      // 4. Creating page in Notion

      // Simulate generation
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Update status
      await this.prisma.generatedDocument.update({
        where: { id: docId },
        data: {
          status: 'COMPLETED',
          content: { generated: true, title, variables },
          generatedAt: new Date(),
        },
      });
    } catch (error) {
      await this.prisma.generatedDocument.update({
        where: { id: docId },
        data: {
          status: 'FAILED',
          errorMessage: error.message,
        },
      });
    }
  }
}
