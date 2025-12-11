import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { File } from '../entities/file.entity';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UploadService {
  private uploadPath: string;

  constructor(
    @InjectRepository(File)
    private fileRepository: Repository<File>,
    private configService: ConfigService,
  ) {
    this.uploadPath = this.configService.get<string>('storage.uploadPath');

    // Create upload directory if it doesn't exist
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    userId?: string,
  ): Promise<File> {
    try {
      // Generate unique filename
      const fileExtension = path.extname(file.originalname);
      const fileName = `${uuidv4()}${fileExtension}`;
      const filePath = path.join(this.uploadPath, fileName);

      // Save file to disk
      fs.writeFileSync(filePath, file.buffer);

      // Save file metadata to database
      const fileEntity = this.fileRepository.create({
        originalName: this.sanitizeFileName(file.originalname),
        fileName,
        mimeType: file.mimetype,
        fileSize: file.size,
        filePath,
        uploadedBy: userId,
      });

      return await this.fileRepository.save(fileEntity);
    } catch (error) {
      throw new InternalServerErrorException('Failed to upload file');
    }
  }

  async uploadMultipleFiles(
    files: Express.Multer.File[],
    userId?: string,
  ): Promise<File[]> {
    const uploadedFiles: File[] = [];

    for (const file of files) {
      const uploadedFile = await this.uploadFile(file, userId);
      uploadedFiles.push(uploadedFile);
    }

    return uploadedFiles;
  }

  async findOne(id: string): Promise<File> {
    const file = await this.fileRepository.findOne({ where: { id } });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    return file;
  }

  async findAll(userId?: string): Promise<File[]> {
    if (userId) {
      return this.fileRepository.find({
        where: { uploadedBy: userId },
        order: { createdAt: 'DESC' },
      });
    }

    return this.fileRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async deleteFile(id: string, userId?: string): Promise<void> {
    const file = await this.findOne(id);

    // Check if user owns the file (if userId is provided)
    if (userId && file.uploadedBy !== userId) {
      throw new NotFoundException('File not found');
    }

    // Delete file from disk
    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    // Delete file metadata from database
    await this.fileRepository.softDelete(id);
  }

  async getFileStream(id: string): Promise<{ stream: fs.ReadStream; file: File }> {
    const file = await this.findOne(id);

    if (!fs.existsSync(file.filePath)) {
      throw new NotFoundException('File not found on disk');
    }

    const stream = fs.createReadStream(file.filePath);

    return { stream, file };
  }

  private sanitizeFileName(fileName: string): string {
    // Remove any potentially dangerous characters
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  }
}
