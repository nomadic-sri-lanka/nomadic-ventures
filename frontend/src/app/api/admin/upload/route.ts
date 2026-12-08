import { NextRequest } from 'next/server';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { verifyToken, unauthorizedResponse } from '@/lib/auth';

const MAX_FILES = 10;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

export async function POST(request: NextRequest) {
  if (!verifyToken(request)) return unauthorizedResponse();

  try {
    const url = new URL(request.url);
    const folder = url.searchParams.get('folder') || 'general';

    const formData = await request.formData();
    const files = formData.getAll('images') as File[];

    if (!files || files.length === 0) {
      return Response.json({ success: false, error: 'No files uploaded' }, { status: 400 });
    }

    if (files.length > MAX_FILES) {
      return Response.json(
        { success: false, error: `You can upload at most ${MAX_FILES} images at once.` },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return Response.json(
          { success: false, error: `Unsupported file type: ${file.type || 'unknown'}. Only JPEG, PNG, WebP, AVIF, and GIF are allowed.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return Response.json(
          { success: false, error: 'Each image must be 10 MB or smaller.' },
          { status: 413 }
        );
      }
    }

    const urls: string[] = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uploadedUrl = await uploadToCloudinary(buffer, folder);
      urls.push(uploadedUrl);
    }

    return Response.json({ success: true, urls });
  } catch (err) {
    console.error('Upload error:', err);
    return Response.json({ success: false, error: 'File upload failed' }, { status: 500 });
  }
}
