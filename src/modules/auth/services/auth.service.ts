import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../../users/services/users.service';
import { TokenService } from './token.service';
import { RolesService } from '../../roles/services/roles.service';
import { MailService } from '../../mail/services/mail.service';
import { EmailVerification } from '../entities/email-verification.entity';
import { PasswordReset } from '../entities/password-reset.entity';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { BcryptUtil } from '../../../common/utils/bcrypt.util';
import { User } from '../../users/entities/user.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private tokenService: TokenService,
    private rolesService: RolesService,
    private mailService: MailService,
    @InjectRepository(EmailVerification)
    private emailVerificationRepository: Repository<EmailVerification>,
    @InjectRepository(PasswordReset)
    private passwordResetRepository: Repository<PasswordReset>,
  ) {}

  async register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(
      registerDto.email,
    );

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await BcryptUtil.hash(registerDto.password);

    // Get default 'user' role
    const userRole = await this.rolesService.findByName('user');

    // Create user
    const user = await this.usersService.create({
      ...registerDto,
      password: hashedPassword,
    });

    // Assign default role
    if (userRole) {
      await this.usersService.assignRoles(user.id, [userRole.id]);
    }

    // Generate email verification token
    const verificationToken = await this.createEmailVerificationToken(
      user.email,
    );

    // Send verification email
    try {
      await this.mailService.sendVerificationEmail(
        user.email,
        user.firstName,
        verificationToken,
      );
    } catch (error) {
      console.error('Failed to send verification email:', error);
      // Don't fail registration if email fails
    }

    return {
      message:
        'Registration successful. Please check your email to verify your account.',
      email: user.email,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException(
        'Please verify your email before logging in',
      );
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account has been deactivated');
    }

    // Generate tokens
    const accessToken = await this.tokenService.generateAccessToken(user);
    const refreshToken = await this.tokenService.generateRefreshToken(user);

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles.map((r) => r.name),
      },
    };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);

    if (!user || !user.password) {
      return null;
    }

    const isPasswordValid = await BcryptUtil.compare(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async refreshTokens(refreshToken: string) {
    const tokenData =
      await this.tokenService.validateRefreshToken(refreshToken);

    if (!tokenData) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Generate new tokens
    const accessToken = await this.tokenService.generateAccessToken(
      tokenData.user,
    );
    const newRefreshToken = await this.tokenService.generateRefreshToken(
      tokenData.user,
    );

    // Revoke old refresh token
    await this.tokenService.revokeRefreshToken(refreshToken);

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken: string) {
    await this.tokenService.revokeRefreshToken(refreshToken);

    return {
      message: 'Logged out successfully',
    };
  }

  async verifyEmail(token: string) {
    const verification = await this.emailVerificationRepository.findOne({
      where: { token },
    });

    if (!verification) {
      throw new BadRequestException('Invalid verification token');
    }

    if (verification.used) {
      throw new BadRequestException('Verification token already used');
    }

    if (verification.expiresAt < new Date()) {
      throw new BadRequestException('Verification token has expired');
    }

    // Find user and verify email
    const user = await this.usersService.findByEmail(verification.email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update user
    await this.usersService.update(user.id, { emailVerified: true } as any);

    // Mark token as used
    verification.used = true;
    await this.emailVerificationRepository.save(verification);

    return {
      message: 'Email verified successfully',
    };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      // Don't reveal if user exists
      return {
        message: 'If the email exists, a password reset link has been sent',
      };
    }

    // Generate password reset token
    const resetToken = await this.createPasswordResetToken(email);

    // Send password reset email
    try {
      await this.mailService.sendPasswordResetEmail(
        email,
        user.firstName,
        resetToken,
      );
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      // Don't reveal if email fails
    }

    return {
      message: 'If the email exists, a password reset link has been sent',
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const resetData = await this.passwordResetRepository.findOne({
      where: { token },
    });

    if (!resetData) {
      throw new BadRequestException('Invalid reset token');
    }

    if (resetData.used) {
      throw new BadRequestException('Reset token already used');
    }

    if (resetData.expiresAt < new Date()) {
      throw new BadRequestException('Reset token has expired');
    }

    // Find user
    const user = await this.usersService.findByEmail(resetData.email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Hash new password
    const hashedPassword = await BcryptUtil.hash(newPassword);

    // Update password
    await this.usersService.update(user.id, {
      password: hashedPassword,
    } as any);

    // Mark token as used
    resetData.used = true;
    await this.passwordResetRepository.save(resetData);

    // Revoke all refresh tokens
    await this.tokenService.revokeAllUserRefreshTokens(user.id);

    // Send password changed confirmation email
    try {
      await this.mailService.sendPasswordChangedEmail(
        user.email,
        user.firstName,
      );
    } catch (error) {
      console.error('Failed to send password changed email:', error);
      // Don't fail the operation if email fails
    }

    return {
      message: 'Password reset successfully',
    };
  }

  async handleOAuthLogin(oauthUser: any) {
    let user = await this.usersService.findByEmail(oauthUser.email);

    if (!user) {
      // Create new user from OAuth data
      const userRole = await this.rolesService.findByName('user');

      user = await this.usersService.create({
        email: oauthUser.email,
        firstName: oauthUser.firstName,
        lastName: oauthUser.lastName,
        password: null, // OAuth users don't have password
        oauthProvider: oauthUser.oauthProvider,
        oauthId: oauthUser.oauthId,
        emailVerified: true, // OAuth emails are pre-verified
        avatar: oauthUser.avatar,
      } as any);

      // Assign default role
      if (userRole) {
        await this.usersService.assignRoles(user.id, [userRole.id]);
      }

      // Reload user with roles
      user = await this.usersService.findOne(user.id);
    } else {
      // Update existing user's OAuth info if not set
      if (!user.oauthId) {
        await this.usersService.update(user.id, {
          oauthProvider: oauthUser.oauthProvider,
          oauthId: oauthUser.oauthId,
          emailVerified: true,
        } as any);

        user = await this.usersService.findOne(user.id);
      }
    }

    // Generate tokens
    const accessToken = await this.tokenService.generateAccessToken(user);
    const refreshToken = await this.tokenService.generateRefreshToken(user);

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles.map((r) => r.name),
      },
    };
  }

  private async createEmailVerificationToken(email: string): Promise<string> {
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours

    const verification = this.emailVerificationRepository.create({
      email,
      token,
      expiresAt,
    });

    await this.emailVerificationRepository.save(verification);

    return token;
  }

  private async createPasswordResetToken(email: string): Promise<string> {
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour

    const resetData = this.passwordResetRepository.create({
      email,
      token,
      expiresAt,
    });

    await this.passwordResetRepository.save(resetData);

    return token;
  }
}
