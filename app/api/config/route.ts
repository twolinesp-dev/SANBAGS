import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';

const dataDir = path.join(process.cwd(), 'data');
const configFile = path.join(dataDir, 'images.json');

export async function GET() {
  try {
    const data = await fs.readFile(configFile, 'utf-8');
    return NextResponse.json(JSON.parse(data));
  } catch (err) {
    console.error('Failed to read config:', err);
    return NextResponse.json({ error: 'Failed to read config' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_session')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const session = await verifySession(token);
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 401 });
    }
    
    const body = await request.json();
    
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(configFile, JSON.stringify(body, null, 2), 'utf-8');
    
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Failed to save config:', err);
    return NextResponse.json({ error: 'Failed to save config' }, { status: 500 });
  }
}
