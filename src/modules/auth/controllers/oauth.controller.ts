import { Controller, Get, UseGuards, Req, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiExcludeEndpoint } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { GoogleOauthGuard } from '../guards/google-oauth.guard';
import { FacebookOauthGuard } from '../guards/facebook-oauth.guard';
import { GithubOauthGuard } from '../guards/github-oauth.guard';
import { Public } from '../../../common/decorators/public.decorator';

@ApiTags('oauth')
@Controller('auth')
export class OAuthController {
  constructor(private readonly authService: AuthService) {}

  // Google OAuth
  @Public()
  @Get('google')
  @UseGuards(GoogleOauthGuard)
  @ApiOperation({ summary: 'Initiate Google OAuth login' })
  async googleAuth() {
    // Guard redirects to Google
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleOauthGuard)
  @ApiExcludeEndpoint()
  async googleAuthCallback(@Req() req: Request, @Res() res: Response) {
    const result = await this.authService.handleOAuthLogin(req.user);

    // Redirect to frontend with tokens
    const redirectUrl = `${process.env.APP_URL}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;
    return res.redirect(redirectUrl);
  }

  // Facebook OAuth
  @Public()
  @Get('facebook')
  @UseGuards(FacebookOauthGuard)
  @ApiOperation({ summary: 'Initiate Facebook OAuth login' })
  async facebookAuth() {
    // Guard redirects to Facebook
  }

  @Public()
  @Get('facebook/callback')
  @UseGuards(FacebookOauthGuard)
  @ApiExcludeEndpoint()
  async facebookAuthCallback(@Req() req: Request, @Res() res: Response) {
    const result = await this.authService.handleOAuthLogin(req.user);

    const redirectUrl = `${process.env.APP_URL}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;
    return res.redirect(redirectUrl);
  }

  // GitHub OAuth
  @Public()
  @Get('github')
  @UseGuards(GithubOauthGuard)
  @ApiOperation({ summary: 'Initiate GitHub OAuth login' })
  async githubAuth() {
    // Guard redirects to GitHub
  }

  @Public()
  @Get('github/callback')
  @UseGuards(GithubOauthGuard)
  @ApiExcludeEndpoint()
  async githubAuthCallback(@Req() req: Request, @Res() res: Response) {
    const result = await this.authService.handleOAuthLogin(req.user);

    const redirectUrl = `${process.env.APP_URL}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;
    return res.redirect(redirectUrl);
  }
}
