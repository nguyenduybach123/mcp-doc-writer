import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { NotionService } from './notion.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('notion')
@UseGuards(JwtAuthGuard)
export class NotionController {
  constructor(private readonly notionService: NotionService) {}

  @Get('workspaces')
  async getWorkspaces(@Req() req: any) {
    return this.notionService.getWorkspaces(req.user.id);
  }

  @Get('pages')
  async getPages(
    @Query('workspaceId') workspaceId: string,
    @Query('databaseId') databaseId?: string
  ) {
    return this.notionService.listPages(workspaceId, databaseId);
  }

  @Get('pages/:pageId')
  async getPage(@Param('pageId') pageId: string, @Query('workspaceId') workspaceId: string) {
    return this.notionService.getPage(workspaceId, pageId);
  }

  @Post('pages')
  async createPage(
    @Body() body: { workspaceId: string; databaseId?: string; title: string; properties?: any; content?: any[] }
  ) {
    return this.notionService.createPage(
      body.workspaceId,
      body.title,
      body.properties,
      body.content,
      body.databaseId
    );
  }

  @Put('pages/:pageId')
  async updatePage(
    @Param('pageId') pageId: string,
    @Body() body: { workspaceId: string; properties?: any; content?: any[] }
  ) {
    return this.notionService.updatePage(body.workspaceId, pageId, body.properties, body.content);
  }

  @Get('databases')
  async getDatabases(@Query('workspaceId') workspaceId: string) {
    return this.notionService.listDatabases(workspaceId);
  }

  @Get('databases/:databaseId')
  async getDatabase(@Param('databaseId') databaseId: string, @Query('workspaceId') workspaceId: string) {
    return this.notionService.getDatabase(workspaceId, databaseId);
  }
}
