
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdmin } from "@/lib/admin";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!
);

// Queue 조회: 누구나 가능
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("song_queue")
    .select("*")
    .order("position", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Queue 조회에 실패했습니다." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, queue: data });
}

// Queue 추가: 관리자만 가능
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { success: false, message: "관리자만 Queue를 추가할 수 있습니다." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { song_id, title, artist, key, level, category, difficulty } = body;

    if (song_id == null || !title || !artist) {
      return NextResponse.json(
        { success: false, message: "노래 정보가 부족합니다." },
        { status: 400 }
      );
    }

    const { data: existing, error: readError } = await supabaseAdmin
      .from("song_queue")
      .select("position")
      .eq("completed", false)
      .order("position", { ascending: false })
      .limit(1);

    if (readError) throw readError;

    const position = (existing?.[0]?.position ?? -1) + 1;

    const { data, error } = await supabaseAdmin
      .from("song_queue")
      .insert({
        song_id: String(song_id),
        title,
        artist,
        song_key: key || null,
        level: level || null,
        category: category || null,
        difficulty: difficulty ?? null,
        position,
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { success: false, message: "이미 Queue에 담긴 노래입니다." },
          { status: 409 }
        );
      }
      throw error;
    }

    return NextResponse.json({ success: true, item: data });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Queue 추가에 실패했습니다." },
      { status: 500 }
    );
  }
}


// Queue 수정: 관리자만 가능
export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { success: false, message: "관리자만 Queue를 수정할 수 있습니다." },
      { status: 403 }
    );
  }

  try {
    const { id, action, position } = await request.json();

    if (id == null) {
      return NextResponse.json(
        { success: false, message: "Queue 항목 ID가 필요합니다." },
        { status: 400 }
      );
    }

    // 대상 Queue 항목 조회
    const { data: currentItem, error: readError } = await supabaseAdmin
      .from("song_queue")
      .select("*")
      .eq("id", id)
      .single();

    if (readError || !currentItem) {
      return NextResponse.json(
        { success: false, message: "Queue 항목을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    // 노래 완료 처리
    if (action === "complete") {
      const { data, error } = await supabaseAdmin
        .from("song_queue")
        .update({ completed: true })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      // 이미 완료된 항목이면 중복 기록하지 않음
      if (!currentItem.completed) {
        const { error: historyError } = await supabaseAdmin
          .from("song_play_history")
          .insert({
            queue_id: currentItem.id,
            song_id: currentItem.song_id,
            title: currentItem.title,
            artist: currentItem.artist,
            sung_at: new Date().toISOString(),
          });

        if (historyError) {
          // 기록 저장 실패 시 완료 상태 되돌리기
          await supabaseAdmin
            .from("song_queue")
            .update({ completed: false })
            .eq("id", id);

          throw historyError;
        }
      }

      return NextResponse.json({ success: true, item: data });
    }

    // 완료 취소 및 해당 기록 삭제
    if (action === "reopen") {
      const { data, error } = await supabaseAdmin
        .from("song_queue")
        .update({ completed: false })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      const { error: historyError } = await supabaseAdmin
        .from("song_play_history")
        .delete()
        .eq("queue_id", id);

      if (historyError) throw historyError;

      return NextResponse.json({ success: true, item: data });
    }

    // 순서 변경
    if (
      action === "move" &&
      Number.isInteger(position) &&
      position >= 0
    ) {
      const { data, error } = await supabaseAdmin
        .from("song_queue")
        .update({ position })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      return NextResponse.json({ success: true, item: data });
    }

    return NextResponse.json(
      { success: false, message: "잘못된 작업입니다." },
      { status: 400 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Queue 수정에 실패했습니다." },
      { status: 500 }
    );
  }
}


// Queue 삭제 및 전체 초기화: 관리자만 가능
export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { success: false, message: "관리자만 Queue를 삭제할 수 있습니다." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const clearAll = searchParams.get("all") === "true";

  // 전체 초기화
  if (clearAll) {
    const { error } = await supabaseAdmin
      .from("song_queue")
      .delete()
      .not("id", "is", null);

    if (error) {
      console.error(error);
      return NextResponse.json(
        { success: false, message: "Queue 전체 초기화에 실패했습니다." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  }

  // 개별 항목 삭제
  if (!id) {
    return NextResponse.json(
      { success: false, message: "삭제할 Queue 항목 ID가 필요합니다." },
      { status: 400 }
    );
  }

  const { error } = await supabaseAdmin
    .from("song_queue")
    .delete()
    .eq("id", id);

  if (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Queue 삭제에 실패했습니다." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
