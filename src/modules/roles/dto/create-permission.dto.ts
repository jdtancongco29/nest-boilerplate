import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({ example: 'users:create' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'users' })
  @IsString()
  resource: string;

  @ApiProperty({ example: 'create' })
  @IsString()
  action: string;

  @ApiPropertyOptional({ example: 'Allows creating new users' })
  @IsString()
  @IsOptional()
  description?: string;
}
