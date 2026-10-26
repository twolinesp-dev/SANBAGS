import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth';

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(request: Request) {
  try {
    const { username, password, token: twoFactorToken } = await request.json();
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';

    const db = getDb();

    // Clean up old rate limits
    db.exec(`DELETE FROM rate_limits WHERE lockout_until IS NOT NULL AND lockout_until < cast(strftime('%s','now') * 1000 as int)`);

    // Check rate limit
    const getRateLimit = db.prepare(`SELECT * FROM rate_limits WHERE ip = ? AND username = ?`);
    let rateLimit = getRateLimit.get(ip, username) as any;

    if (rateLimit && rateLimit.lockout_until) {
      if (rateLimit.lockout_until > Date.now()) {
        return NextResponse.json({ error: 'Too many attempts. Account locked temporarily.' }, { status: 429 });
      }
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;

    if (!user) {
      recordFailedAttempt(db, ip, username, rateLimit);
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!isMatch) {
      recordFailedAttempt(db, ip, username, rateLimit);
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // Reset rate limits on success
    db.prepare('DELETE FROM rate_limits WHERE ip = ? AND username = ?').run(ip, username);

    // If 2FA enabled, verify token
    if (user.two_factor_enabled) {
      if (!twoFactorToken) {
        return NextResponse.json({ require2fa: true, message: '2FA token required' });
      }

      // Check the token against the secret
      const { verifySync } = require('otplib');
      const isValidRes = verifySync({ token: twoFactorToken, secret: user.two_factor_secret, strategy: 'totp' });
      const isValid = isValidRes?.valid === true;
      
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid 2FA token' }, { status: 401 });
      }
    }

    const token = await createSession(user.id, user.role, user.username);
    
    const response = NextResponse.json({ success: true, role: user.role });
    response.cookies.set({
      name: 'auth_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 // 24 hours
    });

    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function recordFailedAttempt(db: any, ip: string, username: string, rateLimit: any) {
  if (rateLimit) {
    const attempts = rateLimit.attempts + 1;
    const lockout_until = attempts >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : null;
    db.prepare('UPDATE rate_limits SET attempts = ?, lockout_until = ?, updated_at = cast(strftime("%s","now") as int) WHERE id = ?')
      .run(attempts, lockout_until, rateLimit.id);
  } else {
    db.prepare('INSERT INTO rate_limits (ip, username, attempts) VALUES (?, ?, 1)')
      .run(ip, username);
  }
}
