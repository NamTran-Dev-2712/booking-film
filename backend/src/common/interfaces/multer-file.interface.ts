import { Multer } from 'multer';

declare module 'express' {
  export interface Request {
    file?: Multer.File;
    files?: {
      [fieldname: string]: Multer.File[];
    };
  }
}

export type File = Multer.File;
