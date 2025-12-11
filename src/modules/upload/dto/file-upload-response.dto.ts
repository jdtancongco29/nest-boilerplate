import { ApiProperty } from '@nestjs/swagger';

export class FileUploadResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  originalName: string;

  @ApiProperty()
  fileName: string;

  @ApiProperty()
  mimeType: string;

  @ApiProperty()
  fileSize: number;

  @ApiProperty()
  filePath: string;

  @ApiProperty()
  uploadedAt: Date;
}

export class MultipleFileUploadResponseDto {
  @ApiProperty({ type: [FileUploadResponseDto] })
  files: FileUploadResponseDto[];

  @ApiProperty()
  totalFiles: number;
}
