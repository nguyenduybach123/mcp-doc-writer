import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../database/prisma.service';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService
  ) {}

  async register(dto: RegisterDto) {
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        password: hashedPassword,
      },
    });

    // Generate token
    const token = this.generateToken(user.id);

    return {
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      },
    };
  }

  async login(dto: LoginDto) {
    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(dto.password, user.password);

    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate token
    const token = this.generateToken(user.id);

    return {
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      },
    };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }

  getNotionAuthUrl() {
    const clientId = this.config.get('NOTION_CLIENT_ID');
    const redirectUri = this.config.get('NOTION_REDIRECT_URI');

    const authUrl = `https://api.notion.com/v1/oauth/authorize?client_id=${clientId}&response_type=code&owner=user&redirect_uri=${encodeURIComponent(
      redirectUri
    )}`;

    return {
      success: true,
      data: { url: authUrl },
    };
  }

  async handleNotionCallback(code: string, userId: string) {
    if (!code) {
      throw new BadRequestException('Authorization code is required');
    }

    // Exchange code for token
    const tokenResponse = await this.exchangeNotionCode(code);

    // Save token to database
    const workspace = await this.prisma.notionWorkspace.create({
      data: {
        userId,
        workspaceId: tokenResponse.workspace_id,
        workspaceName: tokenResponse.workspace_name,
        workspaceIcon: tokenResponse.workspace_icon,
        botId: tokenResponse.bot_id,
        notionTokens: {
          create: {
            accessToken: tokenResponse.access_token,
            tokenType: tokenResponse.token_type || 'bearer',
          },
        },
      },
      include: {
        notionTokens: true,
      },
    });

    return {
      success: true,
      data: workspace,
    };
  }

  private async exchangeNotionCode(code: string) {
    const clientId = this.config.get('NOTION_CLIENT_ID');
    const clientSecret = this.config.get('NOTION_CLIENT_SECRET');
    const redirectUri = this.config.get('NOTION_REDIRECT_URI');

    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const response = await fetch('https://api.notion.com/v1/oauth/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!response.ok) {
      throw new BadRequestException('Failed to exchange authorization code');
    }

    return response.json();
  }

  private generateToken(userId: string): string {
    return this.jwtService.sign({ sub: userId });
  }
}
