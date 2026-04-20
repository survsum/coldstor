import { NextRequest, NextResponse } from 'next/server';

const MAX_SIZE = 10 * 1024 * 1024;
const ACCEPTED = ['image/jpeg','image/jpg','image/png','image/webp','image/gif','image/avif','image/svg+xml','image/bmp'];

export async function POST(req: NextRequest) {
  if (req.cookies.get('admin_session')?.value !== 'authenticated') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    if (file.size > MAX_SIZE) return NextResponse.json({ error: 'File too large. Max 10MB.' }, { status: 400 });

    const isImage = ACCEPTED.includes(file.type) || /\.(jpg|jpeg|png|webp|gif|avif|svg|bmp)$/i.test(file.name);
    if (!isImage) return NextResponse.json({ error: 'Please upload an image file.' }, { status: 400 });

    const cloudName    = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

    // ── Cloudinary via multipart upload (more reliable than base64) ──
    if (cloudName && uploadPreset) {
      const bytes  = await file.arrayBuffer();
      const blob   = new Blob([bytes], { type: file.type });

      const cloud = new FormData();
      cloud.append('file', blob, file.name);
      cloud.append('upload_preset', uploadPreset);
      cloud.append('folder', 'colddog-products');

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body: cloud }
      );

      const text = await res.text();
      let data: any;
      try { data = JSON.parse(text); } catch { throw new Error('Cloudinary returned invalid response'); }

      if (!res.ok) {
        console.error('Cloudinary error:', data);
        throw new Error(data?.error?.message || `Cloudinary upload failed (${res.status})`);
      }

      return NextResponse.json({ url: data.secure_url, filename: data.public_id });
    }

    // ── Dev: local filesystem ──
    if (process.env.NODE_ENV === 'development') {
      const { writeFile, mkdir } = await import('fs/promises');
      const { default: path }    = await import('path');
      const ext      = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const filename = `product_${Date.now()}_${Math.random().toString(36).slice(2,8)}.${ext}`;
      const dir      = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
      return NextResponse.json({ url: `/uploads/${filename}`, filename });
    }

    return NextResponse.json({
      error: 'Image uploads require Cloudinary. Set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET in Vercel Environment Variables.',
    }, { status: 501 });

  } catch (err: any) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 500 });
  }
}
