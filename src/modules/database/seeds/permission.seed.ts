import { DataSource } from 'typeorm';
import { Permission } from '../../roles/entities/permission.entity';

export async function seedPermissions(dataSource: DataSource) {
  const permissionRepository = dataSource.getRepository(Permission);

  const permissions = [
    {
      name: 'users:create',
      resource: 'users',
      action: 'create',
      description: 'Create new users',
    },
    {
      name: 'users:read',
      resource: 'users',
      action: 'read',
      description: 'View users',
    },
    {
      name: 'users:update',
      resource: 'users',
      action: 'update',
      description: 'Update users',
    },
    {
      name: 'users:delete',
      resource: 'users',
      action: 'delete',
      description: 'Delete users',
    },
    {
      name: 'roles:create',
      resource: 'roles',
      action: 'create',
      description: 'Create new roles',
    },
    {
      name: 'roles:read',
      resource: 'roles',
      action: 'read',
      description: 'View roles',
    },
    {
      name: 'roles:update',
      resource: 'roles',
      action: 'update',
      description: 'Update roles',
    },
    {
      name: 'roles:delete',
      resource: 'roles',
      action: 'delete',
      description: 'Delete roles',
    },
    {
      name: 'audit:read',
      resource: 'audit',
      action: 'read',
      description: 'View audit logs',
    },
  ];

  for (const permissionData of permissions) {
    const exists = await permissionRepository.findOne({
      where: { name: permissionData.name },
    });
    if (!exists) {
      const permission = permissionRepository.create(permissionData);
      await permissionRepository.save(permission);
      console.log(`Created permission: ${permissionData.name}`);
    }
  }

  console.log('Permissions seeding completed');
}
