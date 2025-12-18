import fs from 'fs/promises';
import path from 'path';
import { UPLOAD_DIRS } from '../middlewares/file.middleware';

const IMAGES_DIR = path.resolve(process.cwd(), 'uploads', 'images');

export async function ensureImagesDir() {
  await fs.mkdir(IMAGES_DIR, { recursive: true });
}

export function fileNameFromPublicUrl(fileName: string) {
  return path.basename(fileName);
}

export async function moveTmpToImages(publicFileName: string) {
  await ensureImagesDir();

  const base = fileNameFromPublicUrl(publicFileName);
  const from = path.join(UPLOAD_DIRS.TMP_DIR, base);
  const to = path.join(IMAGES_DIR, base);

  await fs.copyFile(from, to);
  await fs.unlink(from).catch(() => {});
}

export async function removeImageByPublicUrl(publicFileName: string) {
  const base = fileNameFromPublicUrl(publicFileName);
  const full = path.join(IMAGES_DIR, base);
  await fs.unlink(full).catch(() => {});
}
