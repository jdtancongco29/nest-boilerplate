import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import {
  AUDIT_METADATA_KEY,
  AuditMetadata,
} from '../decorators/audit.decorator';
import { AuditService } from '../../modules/audit/services/audit.service';
import { AuditAction } from '../../modules/audit/entities/audit-log.entity';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    @Inject(AuditService)
    private auditService: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const auditMetadata = this.reflector.get<AuditMetadata>(
      AUDIT_METADATA_KEY,
      context.getHandler(),
    );

    // Only audit if the @Audit decorator is present
    if (!auditMetadata) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;
    const ipAddress = request.ip;
    const userAgent = request.headers['user-agent'];

    // Extract entity ID from params or body
    const idParam = auditMetadata.idParam || 'id';
    const entityId =
      request.params[idParam] || request.body[idParam] || 'unknown';

    // Capture request body for changes
    const changes = { ...request.body };

    return next.handle().pipe(
      tap(async (response) => {
        try {
          // Log the audit entry
          await this.auditService.create({
            userId,
            entityName: auditMetadata.entityName,
            entityId: String(entityId),
            action: auditMetadata.action,
            changes: changes,
            ipAddress,
            userAgent,
          });
        } catch (error) {
          // Don't fail the request if audit logging fails
          console.error('Audit logging failed:', error);
        }
      }),
    );
  }
}
