import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
  MemoryHealthIndicator,
  DiskHealthIndicator,
} from '@nestjs/terminus';
import { Public } from '../../../common/decorators/public.decorator';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
    private memory: MemoryHealthIndicator,
    private disk: DiskHealthIndicator,
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Check overall application health' })
  @ApiResponse({
    status: 200,
    description: 'Application is healthy',
  })
  @ApiResponse({
    status: 503,
    description: 'Application is unhealthy',
  })
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
      () => this.memory.checkHeap('memory_heap', 150 * 1024 * 1024), // 150MB
      () => this.memory.checkRSS('memory_rss', 150 * 1024 * 1024), // 150MB
    ]);
  }

  @Public()
  @Get('db')
  @HealthCheck()
  @ApiOperation({ summary: 'Check database connectivity' })
  @ApiResponse({
    status: 200,
    description: 'Database is healthy',
  })
  @ApiResponse({
    status: 503,
    description: 'Database is unhealthy',
  })
  checkDatabase() {
    return this.health.check([() => this.db.pingCheck('database')]);
  }

  @Public()
  @Get('memory')
  @HealthCheck()
  @ApiOperation({ summary: 'Check memory usage' })
  @ApiResponse({
    status: 200,
    description: 'Memory is healthy',
  })
  @ApiResponse({
    status: 503,
    description: 'Memory usage is too high',
  })
  checkMemory() {
    return this.health.check([
      () => this.memory.checkHeap('memory_heap', 150 * 1024 * 1024),
      () => this.memory.checkRSS('memory_rss', 150 * 1024 * 1024),
    ]);
  }

  @Public()
  @Get('disk')
  @HealthCheck()
  @ApiOperation({ summary: 'Check disk space' })
  @ApiResponse({
    status: 200,
    description: 'Disk space is healthy',
  })
  @ApiResponse({
    status: 503,
    description: 'Disk space is low',
  })
  checkDisk() {
    return this.health.check([
      () =>
        this.disk.checkStorage('disk', {
          path: '/',
          thresholdPercent: 0.9, // Alert if disk is 90% full
        }),
    ]);
  }
}
