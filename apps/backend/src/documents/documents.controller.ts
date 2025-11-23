import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  // Templates
  @Get('templates')
  async getTemplates(@Req() req: any, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.documentsService.getTemplates(req.user.id, page, limit);
  }

  @Get('templates/:id')
  async getTemplate(@Param('id') id: string, @Req() req: any) {
    return this.documentsService.getTemplate(id, req.user.id);
  }

  @Post('templates')
  async createTemplate(@Body() body: any, @Req() req: any) {
    return this.documentsService.createTemplate(req.user.id, body);
  }

  @Put('templates/:id')
  async updateTemplate(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.documentsService.updateTemplate(id, req.user.id, body);
  }

  @Delete('templates/:id')
  async deleteTemplate(@Param('id') id: string, @Req() req: any) {
    return this.documentsService.deleteTemplate(id, req.user.id);
  }

  // Generated Documents
  @Get('generated')
  async getGeneratedDocs(@Req() req: any, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.documentsService.getGeneratedDocs(req.user.id, page, limit);
  }

  @Get('generated/:id')
  async getGeneratedDoc(@Param('id') id: string, @Req() req: any) {
    return this.documentsService.getGeneratedDoc(id, req.user.id);
  }

  @Post('generate')
  async generateDocument(@Body() body: { templateId: string; title: string; variables?: any }, @Req() req: any) {
    return this.documentsService.generateDocument(req.user.id, body);
  }
}
