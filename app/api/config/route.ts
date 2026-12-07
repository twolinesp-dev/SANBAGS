import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { supabaseAdmin, supabasePublic } from '@/lib/supabase';

/**
 * GET /api/config
 * Public — reads the site config row. No auth required.
 */
export async function GET() {
  try {
    const { data, error } = await supabasePublic
      .from('site_config')
      .select('hero, banners, products, manufacturing, parallax, content, section_order')
      .eq('id', 1)
      .single();

    if (error || !data) {
      console.error('Failed to read config:', error);
      return NextResponse.json({ error: 'Failed to read config' }, { status: 500 });
    }

    // Normalise snake_case column back to camelCase for the frontend
    return NextResponse.json({
      hero: data.hero,
      banners: data.banners,
      products: data.products,
      manufacturing: data.manufacturing,
      parallax: data.parallax,
      content: data.content,
      sectionOrder: data.section_order,
    });
  } catch (err) {
    console.error('Config GET error:', err);
    return NextResponse.json({ error: 'Failed to read config' }, { status: 500 });
  }
}

/**
 * POST /api/config
 * Admin only — persists the full site config.
 */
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

    const { error } = await supabaseAdmin
      .from('site_config')
      .update({
        hero: body.hero,
        banners: body.banners ?? [],
        products: body.products,
        manufacturing: body.manufacturing,
        parallax: body.parallax,
        content: body.content ?? {},
        section_order: body.sectionOrder ?? [],
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);

    if (error) {
      console.error('Failed to save config:', error);
      return NextResponse.json({ error: 'Failed to save config' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Config POST error:', err);
    return NextResponse.json({ error: 'Failed to save config' }, { status: 500 });
  }
}
