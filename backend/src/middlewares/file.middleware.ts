import type { Request } from 'express';
import multer, { type FileFilterCallback, Options, type StorageEngine } from 'multer';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';
import { BadRequestError } from '../errors/bad-request.error';

const TMP_DIR = path.resolve(process.cwd(), 'uploads', 'tmp');
fs.mkdirSync(TMP_DIR, { recursive: true });

export const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
] as const;

type AllowedMime = (typeof ALLOWED_MIME_TYPES)[number];

const MIME_TO_EXT: Record<AllowedMime, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
};

function isAllowedMime(mime: string): mime is AllowedMime {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mime);
}

const storage: StorageEngine = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, TMP_DIR),
  filename: (_req, file, cb) => {
    if (!isAllowedMime(file.mimetype)) {
      cb(new BadRequestError('Недопустимый тип файла'), '');
      return;
    }

    const ext = MIME_TO_EXT[file.mimetype];
    const name = crypto.randomBytes(16).toString('hex');
    cb(null, `${name}${ext}`);
  },
});

const fileFilter: Options['fileFilter'] = (_req: Request, file, cb: FileFilterCallback) => {
  if (!isAllowedMime(file.mimetype)) {
    cb(new BadRequestError('Недопустимый тип файла'));
    return;
  }
  cb(null, true);
};

const fileMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
});

export default fileMiddleware;

export const UPLOAD_DIRS = {
  TMP_DIR,
};
