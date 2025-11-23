import { Module } from '@nestjs/common';
import { McpController } from './mcp.controller';
import { McpService } from './mcp.service';
import { NotionModule } from '../notion/notion.module';
import { DocumentsModule } from '../documents/documents.module';

@Module({
  imports: [NotionModule, DocumentsModule],
  controllers: [McpController],
  providers: [McpService],
  exports: [McpService],
})
export class McpModule {}
