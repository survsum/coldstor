import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/userAuth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const userPayload = await getUserFromRequest(req);
  if (!userPayload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Max 5MB' }, { status: 400 });

    const cloudName    = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

    let url = '';

    if (cloudName && uploadPreset) {
      const bytes = await file.arrayBuffer();
      const blob  = new Blob([bytes], { type: file.type });
      const cloud = new FormData();
      cloud.append('file', blob, file.name);
      cloud.append('upload_preset', uploadPreset);
      cloud.append('folder', 'colddog-avatars');

      const res  = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method:'POST', body:cloud });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || 'Cloudinary failed');
      url = data.secure_url;
    } else if (process.env.NODE_ENV === 'development') {
      // Dev: save locally
      const { writeFile, mkdir } = await import('fs/promises');
      const { default: path }    = await import('path');
      const ext  = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const name = `avatar_${userPayload.id}_${Date.now()}.${ext}`;
      const dir  = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
      url = `/uploads/${name}`;
    } else {
      return NextResponse.json({ error: 'Configure Cloudinary for avatar uploads' }, { status: 501 });
    }

    await prisma.user.update({ where: { id: userPayload.id }, data: { avatar: url } });
    return NextResponse.json({ success: true, url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 500 });
  }
}
