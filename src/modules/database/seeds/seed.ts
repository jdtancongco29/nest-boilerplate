import { DataSource } from 'typeorm';
import dataSource from '../../../../ormconfig';
import { seedRoles } from './role.seed';
import { seedPermissions } from './permission.seed';
import { seedUsers } from './user.seed';

async function runSeeds() {
  try {
    await dataSource.initialize();
    console.log('Database connected');

    console.log('Seeding permissions...');
    await seedPermissions(dataSource);

    console.log('Seeding roles...');
    await seedRoles(dataSource);

    console.log('Seeding users...');
    await seedUsers(dataSource);

    console.log('Seeding completed successfully!');
    await dataSource.destroy();
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

runSeeds();
