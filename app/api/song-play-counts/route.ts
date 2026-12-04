import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { songNameKey, type PlayCounts } from '../../songbook/play-counts';

export async function GET() {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
  const counts: PlayCounts = { byId: Object.create(null), byName: Object.create(null) };
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const size = 500;
    for (let offset = 0; ; offset += size) {
      const { data, error } = await db.from('song_play_history').select('id,song_id,title,artist').order('id', { ascending: true }).range(offset, offset + size - 1);
      if (error) throw error;
      for (const row of data ?? []) {
        const hasId = row.song_id != null && String(row.song_id) !== '';
        const key = hasId ? String(row.song_id) : songNameKey(row.title, row.artist);
        const target = hasId ? counts.byId : counts.byName;
        target[key] = (target[key] ?? 0) + 1;
      }
      if (!data || data.length < size) break;
    }
    return NextResponse.json(counts, { headers });
  } catch (error) {
    console.error('Song play counts query failed', error);
    return NextResponse.json({ message: '노래 기록 조회 실패' }, { status: 500, headers });
  }
}
