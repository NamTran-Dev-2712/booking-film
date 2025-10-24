import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { CloudinaryModule } from 'src/config/cloudinary/cloudinary.module';

@Module({
  imports: [CloudinaryModule],
  providers: [UploadService],
  exports: [UploadService],
})
export class UploadModule {}
