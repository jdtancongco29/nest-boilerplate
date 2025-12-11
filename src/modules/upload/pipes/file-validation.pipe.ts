import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FileValidationPipe implements PipeTransform {
  constructor(private configService: ConfigService) {}

  transform(file: Express.Multer.File): Express.Multer.File {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Get allowed file types from config
    const allowedTypes = this.configService
      .get<string>('storage.allowedMimeTypes')
      .split(',')
      .map((type) => type.trim());

    // Get max file size from config
    const maxSize = this.configService.get<number>('storage.maxFileSize');

    // Validate MIME type
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`,
      );
    }

    // Validate file size
    if (file.size > maxSize) {
      const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(2);
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${maxSizeMB}MB`,
      );
    }

    return file;
  }
}

@Injectable()
export class FilesValidationPipe implements PipeTransform {
  constructor(private configService: ConfigService) {}

  transform(files: Express.Multer.File[]): Express.Multer.File[] {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    const fileValidationPipe = new FileValidationPipe(this.configService);

    // Validate each file
    files.forEach((file) => fileValidationPipe.transform(file));

    return files;
  }
}
