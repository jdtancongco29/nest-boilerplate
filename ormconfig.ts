import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';

config();

const baseConfig = {
  entities: [__dirname + '/src/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/src/modules/database/migrations/*{.ts,.js}'],
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  logging: process.env.DB_LOGGING === 'true',
};

// MySQL Configuration (Primary)
const mysqlConfig: DataSourceOptions = {
  ...baseConfig,
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || 'nestjs_boilerplate',
};

// PostgreSQL Configuration (Alternative - Commented)
// const postgresConfig: DataSourceOptions = {
//   ...baseConfig,
//   type: 'postgres',
//   host: process.env.DB_HOST || 'localhost',
//   port: parseInt(process.env.DB_PORT, 10) || 5432,
//   username: process.env.DB_USERNAME || 'postgres',
//   password: process.env.DB_PASSWORD || 'password',
//   database: process.env.DB_DATABASE || 'nestjs_boilerplate',
//   ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
// };

// MongoDB Configuration (Alternative - Commented)
// const mongoConfig: DataSourceOptions = {
//   type: 'mongodb',
//   url: `mongodb://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_DATABASE}?authSource=${process.env.DB_AUTH_SOURCE || 'admin'}`,
//   entities: [__dirname + '/src/**/*.entity{.ts,.js}'],
//   synchronize: process.env.DB_SYNCHRONIZE === 'true',
//   useUnifiedTopology: true,
// };

// Select configuration based on DB_TYPE
let dataSourceConfig: DataSourceOptions;

switch (process.env.DB_TYPE) {
  // case 'postgres':
  //   dataSourceConfig = postgresConfig;
  //   break;
  // case 'mongodb':
  //   dataSourceConfig = mongoConfig;
  //   break;
  default:
    dataSourceConfig = mysqlConfig;
}

export default new DataSource(dataSourceConfig);
