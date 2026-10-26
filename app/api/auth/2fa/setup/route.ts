import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { verifySession } from '@/lib/auth';
import { cookies } from 'next/headers';
import { generateSecret, generateURI } from 'otplib';
import qrcode from 'qrcode';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_session')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifySession(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.userId) as any;

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.two_factor_enabled) {
      return NextResponse.json({ error: '2FA is already enabled' }, { status: 400 });
    }

    // Generate secret
    const secret = generateSecret();
    const otpauth = generateURI({ label: user.username, issuer: 'SANBAGS', secret, strategy: 'totp' });
    
    // Save secret temporarily in db (not enabled yet)
    db.prepare('UPDATE users SET two_factor_secret = ? WHERE id = ?').run(secret, user.id);

    // Generate QR code
    const qrCodeUrl = await qrcode.toDataURL(otpauth);

    return NextResponse.json({
      secret,
      qrCodeUrl
    });

  } catch (error) {
    console.error('2FA setup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
