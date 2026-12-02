
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdmin } from "@/lib/admin";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!
);

// 노래 기록 조회: 누구나 가능
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("song_play_history")
    .select("*")
    .order("sung_at", { ascending: false });

  if (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "노래 기록 조회에 실패했습니다." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, history: data });
}

// 노래 기록 직접 추가: 관리자만 가능
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { success: false, message: "관리자만 기록을 추가할 수 있습니다." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { song_id, title, artist, sung_at } = body;

    if (!title?.trim() || !artist?.trim()) {
      return NextResponse.json(
        { success: false, message: "노래 제목과 가수를 입력해주세요." },
        { status: 400 }
      );
    }

    const record = {
      queue_id: null,
      song_id: song_id ? String(song_id) : null,
      title: title.trim(),
      artist: artist.trim(),
      sung_at: sung_at || new Date().toISOString(),
    };

    const { data, error } = await supabaseAdmin
      .from("song_play_history")
      .insert(record)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, item: data });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "노래 기록 추가에 실패했습니다." },
      { status: 500 }
    );
  }
}

// 노래 기록 수정: 관리자만 가능
export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { success: false, message: "관리자만 기록을 수정할 수 있습니다." },
      { status: 403 }
    );
  }

  try {
    const { id, title, artist, song_id, sung_at } = await request.json();

    if (id == null || !title?.trim() || !artist?.trim()) {
      return NextResponse.json(
        { success: false, message: "기록 ID, 노래 제목, 가수를 확인해주세요." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("song_play_history")
      .update({
        title: title.trim(),
        artist: artist.trim(),
        song_id: song_id ? String(song_id) : null,
        sung_at: sung_at || new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, item: data });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "노래 기록 수정에 실패했습니다." },
      { status: 500 }
    );
  }
}

// 노래 기록 삭제: 관리자만 가능
export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { success: false, message: "관리자만 기록을 삭제할 수 있습니다." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { success: false, message: "삭제할 기록 ID가 필요합니다." },
      { status: 400 }
    );
  }

  const { error } = await supabaseAdmin
    .from("song_play_history")
    .delete()
    .eq("id", id);

  if (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "노래 기록 삭제에 실패했습니다." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
