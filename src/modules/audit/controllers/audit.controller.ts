import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuditService } from '../services/audit.service';
import { QueryAuditDto } from '../dto/query-audit.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';

@ApiTags('audit')
@Controller('audit')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Get audit logs (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated audit logs',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  findAll(@Query() queryDto: QueryAuditDto) {
    return this.auditService.findAll(queryDto);
  }

  @Get('entity')
  @Roles('admin')
  @ApiOperation({ summary: 'Get audit logs for a specific entity (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Returns audit logs for the specified entity',
  })
  findByEntity(
    @Query('entityName') entityName: string,
    @Query('entityId') entityId: string,
  ) {
    return this.auditService.findByEntity(entityName, entityId);
  }

  @Get('user')
  @Roles('admin')
  @ApiOperation({
    summary: 'Get audit logs for a specific user (admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns audit logs for the specified user',
  })
  findByUser(
    @Query('userId') userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.auditService.findByUser(userId, limit);
  }
}
