import { Injectable } from '@nestjs/common';
import { File } from 'src/common/interfaces/multer-file.interface';
import { UPLOAD_FOLDER } from 'src/common/utils/constants/upload.constant';
import { CloudinaryService } from 'src/config/cloudinary/cloudinary.service';

@Injectable()
export class UploadService {
  constructor(private cloudinaryService: CloudinaryService) {}

  async updateAvatar(file: File, public_id: string) {
    if (public_id != null) {
      // delete avatar
      await this.cloudinaryService.deleteFile(public_id);

      // upload new avatar
      return await this.cloudinaryService.uploadFileToFolder(
        file,
        UPLOAD_FOLDER.AVATARS,
      );
    } else {
      return await this.cloudinaryService.uploadFileToFolder(
        file,
        UPLOAD_FOLDER.AVATARS,
      );
    }
  }

  async updateAvatarBuffer(buffer: Buffer) {
    return await this.cloudinaryService.uploadBufferToFolder(
      buffer,
      UPLOAD_FOLDER.AVATARS,
    );
  }

  async uploadNewAvatar(file: File) {
    return await this.cloudinaryService.uploadFileToFolder(
      file,
      UPLOAD_FOLDER.AVATARS,
    );
  }

  async uploadAvatarInFolder(file: File, folder: string) {
    return await this.cloudinaryService.uploadFileToFolder(file, folder);
  }

  async deleteImage(public_id: string) {
    return await this.cloudinaryService.deleteFile(public_id);
  }
}
