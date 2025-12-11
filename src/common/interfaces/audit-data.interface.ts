export interface AuditData {
  userId?: string;
  entityName: string;
  entityId: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  changes?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}
