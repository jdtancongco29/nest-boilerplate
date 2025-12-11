import { SetMetadata } from '@nestjs/common';
import { AuditAction } from '../../modules/audit/entities/audit-log.entity';

export interface AuditMetadata {
  entityName: string;
  action: AuditAction;
  idParam?: string; // The parameter name that contains the entity ID (default: 'id')
}

export const AUDIT_METADATA_KEY = 'audit_metadata';

/**
 * Decorator to mark a controller method for audit logging
 * @param metadata - Configuration for audit logging
 * @example
 * @Audit({ entityName: 'User', action: AuditAction.CREATE })
 * @Audit({ entityName: 'User', action: AuditAction.UPDATE, idParam: 'id' })
 */
export const Audit = (metadata: AuditMetadata) =>
  SetMetadata(AUDIT_METADATA_KEY, metadata);
