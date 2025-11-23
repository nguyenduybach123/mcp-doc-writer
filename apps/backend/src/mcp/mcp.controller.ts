import { Controller, Post, Body, Get } from '@nestjs/common';
import { McpService } from './mcp.service';

@Controller('mcp')
export class McpController {
  constructor(private readonly mcpService: McpService) {}

  @Get('tools')
  async getTools() {
    return this.mcpService.getAvailableTools();
  }

  @Post('execute')
  async executeTool(@Body() body: { tool: string; arguments: any; userId?: string }) {
    return this.mcpService.executeTool(body.tool, body.arguments, body.userId);
  }

  @Get('logs')
  async getLogs() {
    return this.mcpService.getExecutionLogs();
  }
}
