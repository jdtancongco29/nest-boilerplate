import { DataSource } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../roles/entities/role.entity';
import { BcryptUtil } from '../../../common/utils/bcrypt.util';

export async function seedUsers(dataSource: DataSource) {
  const userRepository = dataSource.getRepository(User);
  const roleRepository = dataSource.getRepository(Role);

  // Get admin role
  const adminRole = await roleRepository.findOne({ where: { name: 'admin' } });
  const userRole = await roleRepository.findOne({ where: { name: 'user' } });

  // Create admin user
  const adminExists = await userRepository.findOne({
    where: { email: 'admin@example.com' },
  });

  if (!adminExists && adminRole) {
    const hashedPassword = await BcryptUtil.hash('Admin@123');

    const admin = userRepository.create({
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      emailVerified: true,
      isActive: true,
      roles: [adminRole],
    });

    await userRepository.save(admin);
    console.log('Admin user created (email: admin@example.com, password: Admin@123)');
  }

  // Create test user
  const testUserExists = await userRepository.findOne({
    where: { email: 'user@example.com' },
  });

  if (!testUserExists && userRole) {
    const hashedPassword = await BcryptUtil.hash('User@123');

    const testUser = userRepository.create({
      email: 'user@example.com',
      password: hashedPassword,
      firstName: 'Test',
      lastName: 'User',
      emailVerified: true,
      isActive: true,
      roles: [userRole],
    });

    await userRepository.save(testUser);
    console.log('Test user created (email: user@example.com, password: User@123)');
  }

  console.log('Users seeding completed');
}
