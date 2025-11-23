import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { NotionModule } from './notion/notion.module';
import { DocumentsModule } from './documents/documents.module';
import { McpModule } from './mcp/mcp.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    AuthModule,
    NotionModule,
    DocumentsModule,
    McpModule,
  ],
})
export class AppModule {}
