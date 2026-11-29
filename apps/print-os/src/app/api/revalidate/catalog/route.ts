import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const configuredSecret = process.env.REVALIDATE_SECRET;
  if (configuredSecret) {
    const provided = request.headers.get('x-revalidate-secret');
    if (provided !== configuredSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  revalidatePath('/products', 'layout');
  revalidatePath('/sitemap.xml');

  return NextResponse.json({ revalidated: true, timestamp: new Date().toISOString() });
}
