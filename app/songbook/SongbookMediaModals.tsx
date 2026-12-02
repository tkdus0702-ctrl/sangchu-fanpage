"use client";

import { getYoutubeEmbedUrl } from "./songbook-utils";

export default function SongbookMediaModals(props: any) {
  const {
    songMediaModal, setSongMediaModal,
  instExpanded, setInstExpanded,
  isAdmin,
  instUrlDraft, setInstUrlDraft, isEditingInstUrl, setIsEditingInstUrl,
  handleSaveInstUrl, savingInstUrl,
  lyricsExpanded, setLyricsExpanded,
  isEditingLyrics, setIsEditingLyrics, lyricsDraft, setLyricsDraft,
  handleSaveLyrics, savingLyrics,
  editingSong, editTitle, setEditTitle, editArtist, setEditArtist,
  categoryList, editCategory, toggleEditCategory, editDifficulty, setEditDifficulty,
  editInstUrl, setEditInstUrl, editLyrics, setEditLyrics,
  closeEdit, savingEdit, handleEdit
  } = props;

  return (
    <>
{/* 통합 노래 감상실 */}
{songMediaModal && (
  <div
    className="fixed inset-0 z-[10001] flex items-center justify-center overflow-y-auto bg-black/70 px-3 py-5 backdrop-blur-sm"
    onClick={() => setSongMediaModal(null)}
  >
    <div
      className="my-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-[#dce8c6] bg-[#fdfefb] shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* 상단 제목 */}
      <div className="flex items-center justify-between border-b border-[#e4efd5] bg-[#f7f9f0] px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-widest text-[#8caf59]">
            SANGCHU SONGBOOK · MUSIC ROOM
          </p>
          <h2 className="mt-1 truncate text-lg font-extrabold text-[#416b36]">
            {songMediaModal.title}
          </h2>
          <p className="text-sm text-[#82936e]">
            {songMediaModal.artist}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSongMediaModal(null)}
          className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-lg text-[#82936e] shadow-sm transition hover:bg-[#e4efd5]"
        >
          ✕
        </button>
      </div>

      {/* 영상 + 가사 아코디언 */}
<div className="grid grid-cols-1 items-start gap-4 bg-[#fbfcf8] p-4 sm:p-5 md:grid-cols-2">

  {/* INST 영상 영역 */}
  <div className="overflow-hidden rounded-2xl border border-[#dce8c6] bg-white">

    <button
      type="button"
      onClick={() => setInstExpanded(!instExpanded)}
      className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-[#f7f9f0]"
    >
      <div>
        <h3 className="font-bold text-[#416b36]">
          ▶ INST 영상
        </h3>
        <p className="mt-1 text-xs text-[#82936e]">
          {songMediaModal.inst_url?.trim()
            ? "등록된 INST 영상"
            : "등록된 영상이 없습니다."}
        </p>
      </div>

      <span className="text-lg text-[#8caf59]">
        {instExpanded ? "−" : "+"}
      </span>
    </button>

    {instExpanded && (
      <div className="border-t border-[#e4efd5]">
        <div className="aspect-video w-full max-w-full bg-black">
          {songMediaModal.inst_url?.trim() &&
          getYoutubeEmbedUrl(songMediaModal.inst_url) ? (
            <iframe
              src={getYoutubeEmbedUrl(songMediaModal.inst_url) || ""}
              title={`${songMediaModal.title} INST`}
              className="h-full w-full"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center text-white">
              <span className="text-4xl">♫</span>
              <p className="text-sm text-white/70">
                재생할 수 있는 영상이 없어요.
              </p>
              <button
                type="button"
                onClick={() =>
                  window.open(
                    `https://www.youtube.com/results?search_query=${encodeURIComponent(
                      `${songMediaModal.title} ${songMediaModal.artist} inst`
                    )}`,
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
                className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-[#416b36]"
              >
                유튜브에서 검색
              </button>
            </div>
          )}
        </div>

       
<div className="border-t border-[#e4efd5] px-4 py-3">
  <div className="flex items-center justify-between gap-3">
    {songMediaModal.inst_url?.trim() ? (
      <button
        type="button"
        onClick={() =>
          window.open(
            songMediaModal.inst_url,
            "_blank",
            "noopener,noreferrer"
          )
        }
        className="text-xs font-semibold text-[#8caf59] hover:underline"
      >
        유튜브에서 영상 열기 ↗
      </button>
    ) : (
      <span className="text-xs text-[#82936e]">
        등록된 영상 링크가 없어요.
      </span>
    )}

    {isAdmin && (
      <button
        type="button"
        onClick={() => {
          setInstUrlDraft(songMediaModal.inst_url || "");
          setIsEditingInstUrl(!isEditingInstUrl);
        }}
        className="rounded-lg border border-[#dce8c6] px-3 py-2 text-xs font-bold text-[#416b36] transition hover:bg-[#f7f9f0]"
      >
        ✏️ 영상 링크 수정
      </button>
    )}
  </div>

  {isAdmin && isEditingInstUrl && (
    <div className="mt-3 flex flex-col gap-2">
      <input
        type="url"
        value={instUrlDraft}
        onChange={(e) => setInstUrlDraft(e.target.value)}
        placeholder="유튜브 영상 URL을 입력하세요."
        className="w-full rounded-xl border border-[#dce8c6] px-3 py-2.5 text-sm outline-none focus:border-[#8caf59]"
      />

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setIsEditingInstUrl(false)}
          className="rounded-lg border border-[#dce8c6] px-3 py-2 text-xs text-[#82936e]"
        >
          취소
        </button>

        <button
          type="button"
          onClick={handleSaveInstUrl}
          disabled={savingInstUrl}
          className="rounded-lg bg-[#8caf59] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#769c48] disabled:opacity-50"
        >
          {savingInstUrl ? "저장 중..." : "저장"}
        </button>
      </div>
    </div>
  )}
</div>

      </div>
    )}
  </div>

  

{/* 가사 영역 */}
<div className="overflow-hidden rounded-2xl border border-[#dce8c6] bg-white">

  <button
    type="button"
    onClick={() => setLyricsExpanded(!lyricsExpanded)}
    className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-[#f7f9f0]"
  >
    <div>
      <h3 className="font-bold text-[#416b36]">
        ♬ 가사
      </h3>
      <p className="mt-1 text-xs text-[#82936e]">
        {songMediaModal.lyrics?.trim()
          ? "등록된 가사"
          : "등록된 가사가 없습니다."}
      </p>
    </div>

    <div className="flex shrink-0 items-center gap-3">
      {isAdmin && (
        <span
          role="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isEditingLyrics) {
              setLyricsDraft(songMediaModal.lyrics || "");
              setLyricsExpanded(true);
            }
            setIsEditingLyrics(!isEditingLyrics);
          }}
          className="rounded-lg border border-[#dce8c6] bg-white px-3 py-2 text-xs font-bold text-[#416b36] transition hover:bg-[#edf5df]"
        >
          {isEditingLyrics ? "수정 취소" : "✏️ 가사 수정"}
        </span>
      )}

      <span className="text-lg text-[#8caf59]">
        {lyricsExpanded ? "−" : "+"}
      </span>
    </div>
  </button>

  {lyricsExpanded && (
    <div className="border-t border-[#e4efd5]">

      {/* 가사 수정 모드 */}
      {isAdmin && isEditingLyrics ? (
        <div className="p-4">
          <textarea
            value={lyricsDraft}
            onChange={(e) => setLyricsDraft(e.target.value)}
            placeholder="가사를 입력하세요."
            rows={14}
            className="w-full resize-y rounded-xl border border-[#dce8c6] px-4 py-3 text-sm leading-7 text-[#526348] outline-none focus:border-[#8caf59]"
          />

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditingLyrics(false)}
              className="rounded-lg border border-[#dce8c6] px-3 py-2 text-xs text-[#82936e]"
            >
              취소
            </button>

            <button
              type="button"
              onClick={handleSaveLyrics}
              disabled={savingLyrics}
              className="rounded-lg bg-[#8caf59] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#769c48] disabled:opacity-50"
            >
              {savingLyrics ? "저장 중..." : "가사 저장"}
            </button>
          </div>
        </div>
      ) : songMediaModal.lyrics?.trim() ? (
        <div className="max-h-[55vh] overflow-y-auto px-5 py-5 md:max-h-[460px]">
          <p className="whitespace-pre-wrap break-words text-sm leading-8 text-[#526348]">
            {songMediaModal.lyrics}
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 px-5 py-8 text-center">
          <span className="text-3xl text-[#dce8c6]">♫</span>
          <p className="text-sm text-[#82936e]">
            등록된 가사가 없어요.
          </p>
          <button
            type="button"
            onClick={() =>
              window.open(
                `https://www.google.com/search?q=${encodeURIComponent(
                  `${songMediaModal.title} ${songMediaModal.artist} 가사`
                )}`,
                "_blank",
                "noopener,noreferrer"
              )
            }
            className="rounded-xl bg-[#8caf59] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#769c48]"
          >
            구글에서 가사 검색
          </button>
        </div>
      )}
    </div>
  )}
</div>

</div>


      {/* 하단 */}
      <div className="flex items-center justify-between border-t border-[#e4efd5] bg-[#f7f9f0] px-5 py-3">
        <span className="text-xs font-medium text-[#a0ad91]">
          SANGCHU SONGBOOK
        </span>
        <button
          type="button"
          onClick={() => setSongMediaModal(null)}
          className="rounded-lg border border-[#dce8c6] bg-white px-4 py-2 text-xs font-bold text-[#416b36] hover:bg-[#edf5df]"
        >
          닫기
        </button>
      </div>
    </div>
  </div>
)}

      {/* 수정 모달 */}
      {editingSong && (
        <div className="fixed inset-0 z-[9999] overflow-y-auto bg-black/40 px-4 py-6">
  <div className="mx-auto my-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold">
              노래 수정
            </h2>

            <p className="mt-1 text-sm text-[#82936e]">
              노래 정보를 수정해주세요.
            </p>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold">
                노래 제목
              </label>

              <input
                value={editTitle}
                onChange={(e) =>
                  setEditTitle(
                    e.target.value
                  )
                }
                className="w-full rounded-xl border border-[#dce8c6] bg-[#f7f9f0] px-4 py-3 text-sm outline-none focus:border-[#8caf59]"
              />
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-sm font-semibold">
                아티스트
              </label>

              <input
                value={editArtist}
                onChange={(e) =>
                  setEditArtist(
                    e.target.value
                  )
                }
                className="w-full rounded-xl border border-[#dce8c6] bg-[#f7f9f0] px-4 py-3 text-sm outline-none focus:border-[#8caf59]"
              />
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-sm font-semibold">
                카테고리
              </label>
              <p className="mb-3 text-xs text-[#82936e]">
                여러 개를 선택할 수 있습니다.
              </p>
              <div className="flex flex-wrap gap-2">
                {categoryList.map((categoryItem: { id: number; name: string }) => {
                  const category = categoryItem.name;
                  const selected = editCategory.includes(category);
                  return (
                    <button
                      key={categoryItem.id}
                      type="button"
                      onClick={() => toggleEditCategory(category)}
                      className={
                        selected
                          ? "rounded-full border border-[#8caf59] bg-[#8caf59] px-3 py-2 text-sm text-white"
                          : "rounded-full border border-[#dce8c6] bg-white px-3 py-2 text-sm text-[#416b36] hover:bg-[#f7f9f0]"
                      }
                    >
                      {selected && "✓ "}
                      {category}
                    </button>
                  );
                })}
              </div>
              {editCategory.length > 0 && (
                <p className="mt-2 text-xs text-[#82936e]">
                  선택됨: {editCategory.join(", ")}
                </p>
              )}
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-sm font-semibold">
                난이도
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setEditDifficulty(
                      null
                    )
                  }
                  className={
                    editDifficulty === null
                      ? "flex-1 rounded-xl border border-[#8caf59] bg-[#8caf59] py-2 text-sm text-white"
                      : "flex-1 rounded-xl border border-[#dce8c6] py-2 text-sm text-[#82936e]"
                  }
                >
                  선택 안 함
                </button>

                {[1, 2, 3, 4, 5].map(
                  (star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        setEditDifficulty(
                          star
                        )
                      }
                      className={
                        editDifficulty ===
                        star
                          ? "flex-1 rounded-xl border border-[#8caf59] bg-[#8caf59] py-2 text-sm text-white"
                          : "flex-1 rounded-xl border border-[#dce8c6] bg-white py-2 text-sm"
                      }
                    >
                      {"⭐".repeat(
                        star
                      )}
                    </button>
                  )
                )}
              </div>
            </div>
{/* INST / MR 링크 */}
<div className="mt-4">
  <label className="mb-2 block text-sm font-semibold">
    INST / MR 링크
  </label>
  <input
    type="url"
    value={editInstUrl}
    onChange={(e) => setEditInstUrl(e.target.value)}
    placeholder="YouTube 또는 INST 영상 주소"
    className="w-full rounded-xl border border-[#dce8c6] bg-[#f7f9f0] px-4 py-3 text-sm outline-none focus:border-[#8caf59]"
  />
  <p className="mt-1 text-xs text-[#82936e]">
    입력한 주소는 앨범 커버의 INST 버튼에 연결됩니다.
  </p>
</div>

{/* 가사 */}
<div className="mt-4">
  <label className="mb-2 block text-sm font-semibold">
    노래 가사
  </label>
  <textarea
    value={editLyrics}
    onChange={(e) => setEditLyrics(e.target.value)}
    rows={8}
    placeholder="가사를 직접 입력해주세요. 줄바꿈도 그대로 표시됩니다."
    className="w-full resize-y rounded-xl border border-[#dce8c6] bg-[#f7f9f0] px-4 py-3 text-sm leading-6 outline-none focus:border-[#8caf59]"
  />
</div>
            <div className="mt-6 flex gap-2">
              <button
                onClick={closeEdit}
                disabled={savingEdit}
                className="flex-1 rounded-xl border border-[#dce8c6] px-4 py-3 text-sm font-medium text-[#8caf59] transition hover:bg-[#f7f9f0] disabled:opacity-50"
              >
                취소
              </button>

              <button
                onClick={handleEdit}
                disabled={savingEdit}
                className="flex-1 rounded-xl bg-[#8caf59] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#739b45] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingEdit
                  ? "저장 중..."
                  : "수정 저장"}
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}
