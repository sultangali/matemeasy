import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/ApiError.js';

const router = Router();
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
await fs.mkdir(UPLOAD_DIR, { recursive: true });

// Keep file in memory, then resize with Sharp (cap at 800px wide, plan §3).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    cb(null, /image\/(png|jpe?g|webp|gif)/.test(file.mimetype));
  },
});

router.post(
  '/image',
  requireAuth,
  requireRole('teacher', 'admin'),
  upload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw ApiError.badRequest('No image provided');
    const name = `${crypto.randomUUID()}.webp`;
    await sharp(req.file.buffer)
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(UPLOAD_DIR, name));
    res.status(201).json({ url: `/uploads/${name}` });
  }),
);

export default router;
