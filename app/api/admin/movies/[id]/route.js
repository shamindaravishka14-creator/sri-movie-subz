import { NextResponse } from 'next/server';
import { isAdmin } from '../../../../../lib/auth';
import { getDb } from '../../../../../lib/db';

export const runtime = 'nodejs';

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  if (typeof body.isPublished !== 'boolean') return NextResponse.json({ error: 'Invalid publish status.' }, { status: 400 });
  try {
    const { rows } = await getDb().query(
      'update public.movies set is_published = $1, updated_at = now() where id = $2 returning id, tmdb_id, title, is_published',
      [body.isPublished, id]
    );
    if (!rows[0]) return NextResponse.json({ error: 'Movie not found.' }, { status: 404 });
    return NextResponse.json({ ok: true, movie: rows[0] });
  } catch (error) {
    console.error('[admin] Publish update failed:', error.message);
    return NextResponse.json({ error: 'Could not update publish status.' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const { id } = await params;
  try {
    await getDb().query('delete from public.movies where id = $1', [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[admin] Movie delete failed:', error.message);
    return NextResponse.json({ error: 'Could not delete movie.' }, { status: 500 });
  }
}
