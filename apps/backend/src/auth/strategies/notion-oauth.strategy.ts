import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotionOAuthStrategy extends PassportStrategy(Strategy, 'notion') {
  constructor(private readonly config: ConfigService) {
    super({
      authorizationURL: 'https://api.notion.com/v1/oauth/authorize',
      tokenURL: 'https://api.notion.com/v1/oauth/token',
      clientID: config.get('NOTION_CLIENT_ID'),
      clientSecret: config.get('NOTION_CLIENT_SECRET'),
      callbackURL: config.get('NOTION_REDIRECT_URI'),
      scope: [],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any) {
    return {
      accessToken,
      refreshToken,
      profile,
    };
  }
}
