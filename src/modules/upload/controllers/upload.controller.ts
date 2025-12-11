import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { UploadService } from '../services/upload.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { FileValidationPipe, FilesValidationPipe } from '../pipes/file-validation.pipe';
import {
  FileUploadResponseDto,
  MultipleFileUploadResponseDto,
} from '../dto/file-upload-response.dto';

@ApiTags('upload')
@Controller('upload')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post()
  @ApiOperation({ summary: 'Upload a single file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'File uploaded successfully',
    type: FileUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid file' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile(FileValidationPipe) file: Express.Multer.File,
    @CurrentUser() user: any,
  ): Promise<FileUploadResponseDto> {
    const uploadedFile = await this.uploadService.uploadFile(file, user.id);

    return {
      id: uploadedFile.id,
      originalName: uploadedFile.originalName,
      fileName: uploadedFile.fileName,
      mimeType: uploadedFile.mimeType,
      fileSize: uploadedFile.fileSize,
      filePath: uploadedFile.filePath,
      uploadedAt: uploadedFile.createdAt,
    };
  }

  @Post('multiple')
  @ApiOperation({ summary: 'Upload multiple files' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Files uploaded successfully',
    type: MultipleFileUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid files' })
  @UseInterceptors(FilesInterceptor('files', 10)) // Max 10 files
  async uploadMultipleFiles(
    @UploadedFiles(FilesValidationPipe) files: Express.Multer.File[],
    @CurrentUser() user: any,
  ): Promise<MultipleFileUploadResponseDto> {
    const uploadedFiles = await this.uploadService.uploadMultipleFiles(
      files,
      user.id,
    );

    return {
      files: uploadedFiles.map((file) => ({
        id: file.id,
        originalName: file.originalName,
        fileName: file.fileName,
        mimeType: file.mimeType,
        fileSize: file.fileSize,
        filePath: file.filePath,
        uploadedAt: file.createdAt,
      })),
      totalFiles: uploadedFiles.length,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all uploaded files' })
  @ApiResponse({
    status: 200,
    description: 'Returns list of uploaded files',
  })
  async findAll(@CurrentUser() user: any) {
    return this.uploadService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Download a file by ID' })
  @ApiResponse({
    status: 200,
    description: 'File downloaded successfully',
  })
  @ApiResponse({ status: 404, description: 'File not found' })
  async downloadFile(
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const { stream, file } = await this.uploadService.getFileStream(id);

    res.set({
      'Content-Type': file.mimeType,
      'Content-Disposition': `attachment; filename="${file.originalName}"`,
      'Content-Length': file.fileSize,
    });

    stream.pipe(res);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a file' })
  @ApiResponse({
    status: 200,
    description: 'File deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'File not found' })
  async deleteFile(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    await this.uploadService.deleteFile(id, user.id);

    return {
      message: 'File deleted successfully',
    };
  }
}
