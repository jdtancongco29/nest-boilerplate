import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private configService: ConfigService) {}

  getInfo() {
    return {
      name: this.configService.get('app.appName'),
      version: '1.0.0',
      description: 'Production-ready NestJS boilerplate with JWT/OAuth authentication, RBAC, and comprehensive security',
      environment: this.configService.get('app.nodeEnv'),
      documentation: `${this.configService.get('app.appUrl')}/api/docs`,
    };
  }
}
