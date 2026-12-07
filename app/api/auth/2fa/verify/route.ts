import { NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth';
import { cookies } from 'next/headers';
import { verifySync } from 'otplib';
import { supabaseAdmin } from '@/lib/supabase';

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

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', payload.userId)
      .maybeSingle();

    if (error || !user || !user.two_factor_secret) {
      return NextResponse.json(
        { error: 'Invalid user or 2FA not initiated' },
        { status: 400 }
      );
    }

    const isValidRes = verifySync({
      token: twoFactorToken,
      secret: user.two_factor_secret,
      strategy: 'totp',
    });
    const isValid = isValidRes?.valid === true;

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid 2FA token' }, { status: 400 });
    }

    // Enable 2FA
    await supabaseAdmin
      .from('users')
      .update({ two_factor_enabled: true })
      .eq('id', user.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('2FA verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
