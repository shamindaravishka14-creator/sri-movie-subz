import { NextResponse } from 'next/server';
import { createAdminToken, safeEqual, ADMIN_COOKIE, adminCookieOptions } from '../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const { username, password } = await request.json();
    if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Admin credentials are not configured on the server.' }, { status: 503 });
    }
    if (!safeEqual(username, process.env.ADMIN_USERNAME) || !safeEqual(password, process.env.ADMIN_PASSWORD)) {
      return NextResponse.json({ error: 'Username or password is incorrect.' }, { status: 401 });
    }

    const token = await createAdminToken(process.env.ADMIN_USERNAME);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
    return response;
  } catch (error) {
    console.error('[auth] Login failed:', error.message);
    return NextResponse.json({ error: 'Could not sign in. Check server configuration.' }, { status: 500 });
  }
}
