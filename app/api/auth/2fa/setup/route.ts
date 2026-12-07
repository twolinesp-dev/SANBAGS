import { NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth';
import { cookies } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase';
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

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', payload.userId)
      .maybeSingle();

    if (error || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.two_factor_enabled) {
      return NextResponse.json({ error: '2FA is already enabled' }, { status: 400 });
    }

    // Generate TOTP secret
    const secret = generateSecret();
    const otpauth = generateURI({
      label: user.username,
      issuer: 'SANBAGS',
      secret,
      strategy: 'totp',
    });

    // Persist the secret (not yet enabled until verified)
    await supabaseAdmin
      .from('users')
      .update({ two_factor_secret: secret })
      .eq('id', user.id);

    const qrCodeUrl = await qrcode.toDataURL(otpauth);

    return NextResponse.json({ secret, qrCodeUrl });
  } catch (error) {
    console.error('2FA setup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
