import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { verifySession } from '@/lib/auth';
import { cookies } from 'next/headers';
import { verifySync } from 'otplib';

export async function POST(request: Request) {
  try {
    const { token: twoFactorToken } = await request.json();
    
    if (!twoFactorToken) {
      return NextResponse.json({ error: 'Missing token' }, { status: 400 });
    }

    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('auth_session')?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifySession(sessionToken);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.userId) as any;

    if (!user || !user.two_factor_secret) {
      return NextResponse.json({ error: 'Invalid user or 2FA not initiated' }, { status: 400 });
    }

    // Verify token
    const isValidRes = verifySync({ token: twoFactorToken, secret: user.two_factor_secret, strategy: 'totp' });
    const isValid = isValidRes?.valid === true;

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid 2FA token' }, { status: 400 });
    }

    // Enable 2FA
    db.prepare('UPDATE users SET two_factor_enabled = 1 WHERE id = ?').run(user.id);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('2FA verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
