import multer from 'multer';
import { env } from '../config/env.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.MAX_FILE_SIZE_BYTES,
    files: 1,
    fields: 10,
    fieldSize: 10 * 1024,
  },
});

export const uploadSingleFile = upload.single('file');
