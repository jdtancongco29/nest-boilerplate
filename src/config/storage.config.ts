import { registerAs } from '@nestjs/config';

export default registerAs('storage', () => ({
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 5242880, // 5MB
  allowedFileTypes:
    process.env.ALLOWED_FILE_TYPES?.split(',') || [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
    ],
  uploadDestination: process.env.UPLOAD_DESTINATION || './uploads',
}));
