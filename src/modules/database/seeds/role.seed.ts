import { DataSource } from 'typeorm';
import { Role } from '../../roles/entities/role.entity';
import { Permission } from '../../roles/entities/permission.entity';

export async function seedRoles(dataSource: DataSource) {
  const roleRepository = dataSource.getRepository(Role);
  const permissionRepository = dataSource.getRepository(Permission);

  // Get all permissions
  const allPermissions = await permissionRepository.find();

  // Get user-specific permissions
  const userPermissions = allPermissions.filter((p) =>
    ['users:read'].includes(p.name),
  );

  // Admin role with all permissions
  let adminRole = await roleRepository.findOne({
    where: { name: 'admin' },
    relations: ['permissions'],
  });

  if (!adminRole) {
    adminRole = roleRepository.create({
      name: 'admin',
      description: 'Administrator with full system access',
      isSystem: true,
      permissions: allPermissions,
    });
    await roleRepository.save(adminRole);
    console.log('Created admin role with all permissions');
  }

  // User role with basic permissions
  let userRole = await roleRepository.findOne({
    where: { name: 'user' },
    relations: ['permissions'],
  });

  if (!userRole) {
    userRole = roleRepository.create({
      name: 'user',
      description: 'Regular user with basic access',
      isSystem: true,
      permissions: userPermissions,
    });
    await roleRepository.save(userRole);
    console.log('Created user role with basic permissions');
  }

  // Moderator role
  let moderatorRole = await roleRepository.findOne({
    where: { name: 'moderator' },
    relations: ['permissions'],
  });

  if (!moderatorRole) {
    const moderatorPermissions = allPermissions.filter((p) =>
      ['users:read', 'users:update', 'audit:read'].includes(p.name),
    );

    moderatorRole = roleRepository.create({
      name: 'moderator',
      description: 'Moderator with elevated access',
      isSystem: false,
      permissions: moderatorPermissions,
    });
    await roleRepository.save(moderatorRole);
    console.log('Created moderator role');
  }

  console.log('Roles seeding completed');
}
