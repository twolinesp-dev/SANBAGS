import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(request: Request) {
  try {
    const { username, password, token: twoFactorToken } = await request.json();
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';

    // --- Clean up expired lockouts ---
    await supabaseAdmin
      .from('rate_limits')
      .delete()
      .not('lockout_until', 'is', null)
      .lt('lockout_until', new Date().toISOString());

    // --- Check rate limit ---
    const { data: rateLimit } = await supabaseAdmin
      .from('rate_limits')
      .select('*')
      .eq('ip', ip)
      .eq('username', username)
      .maybeSingle();

    if (rateLimit?.lockout_until && new Date(rateLimit.lockout_until) > new Date()) {
      return NextResponse.json(
        { error: 'Too many attempts. Account locked temporarily.' },
        { status: 429 }
      );
    }

    // --- Fetch user ---
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (userError || !user) {
      await recordFailedAttempt(ip, username, rateLimit);
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // --- Verify password ---
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      await recordFailedAttempt(ip, username, rateLimit);
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // --- Reset rate limits on success ---
    await supabaseAdmin
      .from('rate_limits')
      .delete()
      .eq('ip', ip)
      .eq('username', username);

    // --- Handle 2FA ---
    if (user.two_factor_enabled) {
      if (!twoFactorToken) {
        return NextResponse.json({ require2fa: true, message: '2FA token required' });
      }

      const { verifySync } = require('otplib');
      const isValidRes = verifySync({
        token: twoFactorToken,
        secret: user.two_factor_secret,
        strategy: 'totp',
      });
      if (!isValidRes?.valid) {
        return NextResponse.json({ error: 'Invalid 2FA token' }, { status: 401 });
      }
    }

    // --- Create session ---
    const token = await createSession(user.id, user.role, user.username);

    const response = NextResponse.json({ success: true, role: user.role });
    response.cookies.set({
      name: 'auth_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function recordFailedAttempt(ip: string, username: string, rateLimit: any) {
  if (rateLimit) {
    const attempts = rateLimit.attempts + 1;
    const lockout_until =
      attempts >= MAX_ATTEMPTS
        ? new Date(Date.now() + LOCKOUT_DURATION_MS).toISOString()
        : null;
    await supabaseAdmin
      .from('rate_limits')
      .update({ attempts, lockout_until, updated_at: new Date().toISOString() })
      .eq('id', rateLimit.id);
  } else {
    await supabaseAdmin
      .from('rate_limits')
      .insert({ ip, username, attempts: 1 });
  }
}
