# NestJS Boilerplate

Production-ready NestJS boilerplate with JWT/OAuth authentication, RBAC, comprehensive security features, and MySQL database support.

## Current Implementation Status

✅ **COMPLETED (Phases 1-5 & 12):**
- ✅ Project structure and dependencies
- ✅ Common/Shared modules (guards, decorators, filters, interceptors, middleware, utilities)
- ✅ Configuration management (all config files)
- ✅ Database module with TypeORM
- ✅ Users module (complete CRUD with soft deletes)
- ✅ Application bootstrap with security (main.ts, app.module.ts)
- ✅ Helmet security headers
- ✅ CORS configuration
- ✅ Rate limiting (100 req/min)
- ✅ Input validation and sanitization (XSS prevention)
- ✅ Exception filters
- ✅ Request logging
- ✅ Swagger API documentation

🚧 **REMAINING (To be implemented):**
- ⏳ Phase 6: Roles & Permissions module (RBAC)
- ⏳ Phase 7: Authentication module (JWT + OAuth2 for Google, Facebook, GitHub)
- ⏳ Phase 8: Audit module (track all data changes)
- ⏳ Phase 9: Mail module (email templates, Nodemailer)
- ⏳ Phase 10: Upload module (file uploads with Multer)
- ⏳ Phase 11: Health module (health check endpoints)
- ⏳ Phase 14: Dockerfile (for production deployment)
- ⏳ Phase 15: Testing setup (unit, integration, E2E tests)

## Features

### Currently Available
- 🔐 **Security**: Helmet, CORS, Rate Limiting, XSS Prevention, Input Validation
- 📊 **Database**: MySQL with TypeORM (PostgreSQL & MongoDB config ready)
- 👥 **User Management**: Full CRUD operations with soft deletes
- 📝 **Logging**: Request/Response logging, Exception logging
- 📚 **API Documentation**: Auto-generated Swagger/OpenAPI docs
- 🔄 **Validation**: Class-validator DTOs with transformation
- 🏗️ **Architecture**: Clean architecture with feature-based modules

### Coming Soon
- 🔑 JWT Authentication & OAuth2 (Google, Facebook, GitHub)
- 👮 Role-Based Access Control (RBAC)
- 📧 Email service with templates
- 📁 File upload handling
- 🏥 Health check endpoints
- 📝 Audit logging for compliance
- 🧪 Comprehensive test suite

## Tech Stack

- **Framework**: NestJS 10.3.0
- **Language**: TypeScript 5.3.3
- **Database**: MySQL 8.0 (TypeORM)
- **Validation**: class-validator, class-transformer
- **Security**: Helmet, CORS, Rate Limiting, XSS Prevention
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest (configured, tests to be written)

## Prerequisites

- Node.js >= 20.x
- npm >= 10.x
- MySQL >= 8.0 (or use Docker Compose)
- Git

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd nestjs-boilerplate
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
The `.env` file has been created with development defaults. Review and modify as needed:
```bash
# .env is already created with sensible defaults
# Modify database credentials if needed
```

### 4. Start MySQL database
Using Docker Compose (recommended):
```bash
docker-compose up -d mysql
```

Or install MySQL manually and create a database:
```sql
CREATE DATABASE nestjs_boilerplate;
```

### 5. Run the application
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The application will be available at:
- **API**: http://localhost:3000/api/v1
- **Swagger Docs**: http://localhost:3000/api/docs

## Project Structure

```
nestjs-boilerplate/
├── src/
│   ├── common/                    # Shared modules
│   │   ├── decorators/           # Custom decorators (@CurrentUser, @Public, @Roles)
│   │   ├── dto/                  # Base DTOs (Pagination, Response)
│   │   ├── entities/             # Base entity with audit fields
│   │   ├── filters/              # Exception filters
│   │   ├── guards/               # Auth & authorization guards
│   │   ├── interceptors/         # Logging, transformation, audit
│   │   ├── interfaces/           # Shared interfaces
│   │   ├── middleware/           # Logger, sanitizer
│   │   └── utils/                # Utilities (bcrypt, sanitizer)
│   ├── config/                   # Configuration files
│   │   ├── app.config.ts
│   │   ├── auth.config.ts
│   │   ├── database.config.ts
│   │   ├── mail.config.ts
│   │   ├── security.config.ts
│   │   ├── storage.config.ts
│   │   └── swagger.config.ts
│   ├── modules/
│   │   ├── database/             # Database module & seeds
│   │   └── users/                # User management module
│   │       ├── controllers/
│   │       ├── dto/
│   │       ├── entities/
│   │       └── services/
│   ├── app.module.ts             # Root module
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts                   # Application bootstrap
├── test/                         # Test files
├── .env                          # Environment variables (created)
├── .env.example                  # Environment template
├── docker-compose.yml            # MySQL/PostgreSQL/MongoDB containers
├── ormconfig.ts                  # TypeORM configuration
├── package.json
└── README.md
```

## Available Scripts

```bash
# Development
npm run start:dev        # Start in watch mode
npm run start:debug      # Start in debug mode

# Production
npm run build            # Build the application
npm run start:prod       # Start production build

# Code Quality
npm run lint             # Lint code
npm run format           # Format code with Prettier

# Testing (tests to be written)
npm run test             # Run unit tests
npm run test:watch       # Run tests in watch mode
npm run test:cov         # Run tests with coverage
npm run test:e2e         # Run E2E tests

# Database
npm run typeorm          # Run TypeORM CLI
npm run migration:generate  # Generate migration
npm run migration:run    # Run migrations
npm run seed:run         # Run database seeds
```

## API Endpoints

### Current Endpoints

#### Root
- `GET /api/v1` - API information

#### Users (requires auth - to be fully functional after Phase 7)
- `POST /api/v1/users` - Create user (Admin only)
- `GET /api/v1/users` - List all users with pagination (Admin only)
- `GET /api/v1/users/me` - Get current user profile
- `GET /api/v1/users/:id` - Get user by ID
- `PATCH /api/v1/users/:id` - Update user (Admin only)
- `PATCH /api/v1/users/me/password` - Change password
- `DELETE /api/v1/users/:id` - Soft delete user (Admin only)

**Note**: User endpoints are protected and require authentication. Full authentication will be available after Phase 7 is implemented.

## Environment Variables

### Application
```env
NODE_ENV=development
PORT=3000
APP_NAME=NestJS Boilerplate
APP_URL=http://localhost:3000
API_PREFIX=api/v1
```

### Database - MySQL (Primary)
```env
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_DATABASE=nestjs_boilerplate
DB_SYNCHRONIZE=true  # Set to false in production
DB_LOGGING=true
```

### Database - PostgreSQL (Alternative - Commented)
To switch to PostgreSQL:
1. Uncomment PostgreSQL config in `.env`
2. Uncomment PostgreSQL service in `docker-compose.yml`
3. Update `DB_TYPE` to `postgres`
4. Uncomment PostgreSQL config in `ormconfig.ts`

### Database - MongoDB (Alternative - Commented)
To switch to MongoDB:
1. Uncomment MongoDB config in `.env`
2. Uncomment MongoDB service in `docker-compose.yml`
3. Update `DB_TYPE` to `mongodb`
4. Uncomment MongoDB config in `ormconfig.ts`

### Security
```env
CORS_ORIGINS=http://localhost:3000,http://localhost:4200
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
```

## Database Management

### Using TypeORM Migrations

```bash
# Generate a migration
npm run migration:generate -- src/modules/database/migrations/InitialMigration

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

### Seeding Database
After implementing Phases 6 & 7, you can seed the database:
```bash
npm run seed:run
```

## Security Features

### Implemented
✅ **Helmet** - Security headers (CSP, HSTS, X-Frame-Options, etc.)
✅ **CORS** - Configurable cross-origin resource sharing
✅ **Rate Limiting** - Prevent brute force attacks (100 req/min default)
✅ **Input Validation** - class-validator on all DTOs
✅ **XSS Prevention** - HTML sanitization on all inputs
✅ **SQL Injection Prevention** - TypeORM parameterized queries
✅ **Password Security** - bcrypt with 12 salt rounds
✅ **Soft Deletes** - Data retention and recovery

### To Be Implemented
⏳ JWT token expiration and refresh
⏳ CSRF protection (will be added in Phase 7)
⏳ OAuth2 authentication
⏳ Role-Based Access Control (RBAC)
⏳ Audit logging
⏳ File upload validation

## API Documentation

Swagger documentation is available at: http://localhost:3000/api/docs

The documentation is auto-generated from:
- Controller decorators (@ApiTags, @ApiOperation)
- DTO decorators (@ApiProperty, @ApiPropertyOptional)
- Response decorators (@ApiResponse, @ApiBearerAuth)

## Testing

Testing infrastructure is set up with Jest. Tests need to be written for each module.

```bash
# Run all tests
npm run test

# Run tests with coverage
npm run test:cov

# Run E2E tests
npm run test:e2e
```

## Development Workflow

### Adding a New Feature Module

1. **Generate module** (or create manually):
```bash
nest g module modules/feature-name
nest g controller modules/feature-name/controllers/feature-name
nest g service modules/feature-name/services/feature-name
```

2. **Create entity** extending BaseEntity for audit fields:
```typescript
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('feature_name')
export class FeatureName extends BaseEntity {
  // Your fields here
}
```

3. **Create DTOs** with validation:
```typescript
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFeatureDto {
  @ApiProperty()
  @IsString()
  name: string;
}
```

4. **Add to AppModule** imports

5. **Document with Swagger** using decorators

## Next Steps to Complete the Boilerplate

### Phase 6: Roles & Permissions Module (RBAC)
Create entities, services, and controllers for roles and permissions:
- `Role` entity (name, description, permissions)
- `Permission` entity (resource, action, name)
- Many-to-many relationships (User-Roles, Role-Permissions)
- Guards for permission checking

### Phase 7: Authentication Module
- JWT strategy and guard
- Local strategy for username/password login
- OAuth strategies (Google, Facebook, GitHub)
- Refresh token mechanism
- Email verification
- Password reset functionality
- Auth controller with endpoints:
  - POST /auth/register
  - POST /auth/login
  - POST /auth/refresh
  - POST /auth/logout
  - POST /auth/forgot-password
  - POST /auth/reset-password
  - GET /auth/verify-email
  - OAuth routes

### Phase 8: Audit Module
- Audit log entity
- Audit interceptor (track CREATE, UPDATE, DELETE)
- Audit service and controller
- Query audit logs by entity, user, date range

### Phase 9: Mail Module
- Nodemailer configuration
- Email templates (Handlebars)
- Mail service with template rendering
- Welcome, verification, password reset emails

### Phase 10: Upload Module
- Multer configuration
- File validation (type, size)
- Upload service
- Upload controller
- File storage management

### Phase 11: Health Module
- Health check endpoints using @nestjs/terminus
- Database health indicator
- Memory health indicator
- Disk health indicator

### Phase 14: Docker Production Setup
- Multi-stage Dockerfile
- Production optimizations
- Docker Compose for full stack

### Phase 15: Testing
- Unit tests for all services
- Integration tests for modules
- E2E tests for API endpoints
- Mocking strategies
- Test coverage >80%

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

**Note**: This boilerplate is currently ~35% complete. Phases 6-11, 14-16 are pending implementation. However, the foundation is solid and ready for development. You can start building your application on top of this structure or continue implementing the remaining phases.
