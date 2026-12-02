"use client";

import type { Dispatch, SetStateAction } from "react";

type Notice = { title: string; content: string };

type SongbookModalsProps = {
  noticeOpen: boolean;
  setNoticeOpen: (value: boolean) => void;
  noticeEditing: boolean;
  setNoticeEditing: (value: boolean) => void;
  notice: Notice;
  noticeTitleDraft: string;
  setNoticeTitleDraft: (value: string) => void;
  noticeContentDraft: string;
  setNoticeContentDraft: (value: string) => void;
  isAdmin: boolean;
  noticeSaving: boolean;
  saveNotice: () => void | Promise<void>;
  artistModalOpen: boolean;
  setArtistModalOpen: (value: boolean) => void;
  allArtists: string[];
  artistModalSearch: string;
  setArtistModalSearch: (value: string) => void;
  artistFilter: Set<string>;
  setArtistFilter: Dispatch<SetStateAction<Set<string>>>;
  artistSongCounts: Map<string, number>;
};

export default function SongbookModals({
  noticeOpen,
  setNoticeOpen,
  noticeEditing,
  setNoticeEditing,
  notice,
  noticeTitleDraft,
  setNoticeTitleDraft,
  noticeContentDraft,
  setNoticeContentDraft,
  isAdmin,
  noticeSaving,
  saveNotice,
  artistModalOpen,
  setArtistModalOpen,
  allArtists,
  artistModalSearch,
  setArtistModalSearch,
  artistFilter,
  setArtistFilter,
  artistSongCounts,
}: SongbookModalsProps) {
  return (
    <>
  {/* 공지사항 모달 */}
{noticeOpen && (
  <div
    className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-[3px]"
    onClick={() => {
      setNoticeOpen(false);
      setNoticeEditing(false);
    }}
  >
    <div
      className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#dce8c6] bg-[#fdfefb] shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      {/* 모달 헤더 */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#e4efd5] bg-[#f7f9f0] px-6 py-5 sm:px-8">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#8caf59]">
            SANGCHU SONGBOOK
          </p>
          <h2 className="mt-1 text-lg font-extrabold text-[#416b36] sm:text-xl">
            📢 {notice.title || "노래책 필독사항"}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setNoticeOpen(false);
            setNoticeEditing(false);
          }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dce8c6] bg-white text-lg text-[#82936e] transition hover:bg-[#edf5df]"
          aria-label="공지 닫기"
        >
          ✕
        </button>
      </div>

      {/* 공지 내용 */}
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
        {noticeEditing ? (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-bold text-[#416b36]">
                공지 제목
              </label>
              <input
                value={noticeTitleDraft}
                onChange={(e) => setNoticeTitleDraft(e.target.value)}
                maxLength={60}
                placeholder="공지 제목"
                className="w-full rounded-xl border border-[#dce8c6] bg-white px-4 py-3 text-sm text-[#416b36] outline-none focus:border-[#8caf59]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#416b36]">
                공지 내용
              </label>
              <textarea
                value={noticeContentDraft}
                onChange={(e) => setNoticeContentDraft(e.target.value)}
                rows={12}
                maxLength={5000}
                placeholder="공지 내용을 입력해주세요."
                className="w-full resize-y rounded-xl border border-[#dce8c6] bg-white px-4 py-3 text-sm leading-7 text-[#416b36] outline-none focus:border-[#8caf59]"
              />
            </div>
          </div>
        ) : (
          <div className="min-h-[180px] whitespace-pre-wrap break-words text-sm leading-8 text-[#416b36] sm:text-base sm:leading-9">
            {notice.content}
          </div>
        )}
      </div>

      {/* 모달 하단 버튼 */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e4efd5] bg-white px-6 py-4 sm:px-8">
        <span className="text-xs text-[#a0ad91]">
          유상츄 노래책
        </span>

        <div className="flex gap-2">
          {isAdmin && !noticeEditing && (
            <button
              type="button"
              onClick={() => {
                setNoticeTitleDraft(notice.title);
                setNoticeContentDraft(notice.content);
                setNoticeEditing(true);
              }}
              className="rounded-xl border border-[#dce8c6] px-4 py-2.5 text-sm font-semibold text-[#8caf59] transition hover:bg-[#f7f9f0]"
            >
              ✏️ 수정
            </button>
          )}

          {noticeEditing && (
            <>
              <button
                type="button"
                onClick={() => setNoticeEditing(false)}
                className="rounded-xl border border-[#dce8c6] px-4 py-2.5 text-sm font-semibold text-[#82936e]"
              >
                취소
              </button>

              <button
                type="button"
                onClick={() => void saveNotice()}
                disabled={noticeSaving}
                className="rounded-xl bg-[#8caf59] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#739b45] disabled:opacity-50"
              >
                {noticeSaving ? "저장 중..." : "저장"}
              </button>
            </>
          )}

          {!noticeEditing && (
            <button
              type="button"
              onClick={() => setNoticeOpen(false)}
              className="rounded-xl bg-[#8caf59] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#739b45]"
            >
              확인
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
)}
{/* 가수 선택 모달 */}
{artistModalOpen && (
  <div
    className="fixed inset-0 z-[9997] flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-[3px]"
    onClick={() => setArtistModalOpen(false)}
  >
    <div
      className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#dce8c6] bg-[#fdfefb] shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      {/* 헤더 */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#e4efd5] bg-[#f7f9f0] px-6 py-5">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#8caf59]">
            SANGCHU SONGBOOK
          </p>
          <h2 className="mt-1 text-lg font-extrabold text-[#416b36]">
            🎤 가수 선택
          </h2>
          <p className="mt-1 text-xs text-[#82936e]">
            원하는 가수를 여러 명 선택할 수 있어요.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setArtistModalOpen(false)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dce8c6] bg-white text-lg text-[#82936e] hover:bg-[#edf5df]"
          aria-label="닫기"
        >
          ✕
        </button>
      </div>

      {/* 검색 및 선택 상태 */}
      <div className="shrink-0 space-y-3 border-b border-[#e4efd5] px-6 py-4">
        <input
          type="text"
          value={artistModalSearch}
          onChange={(e) => setArtistModalSearch(e.target.value)}
          placeholder="가수 이름 검색..."
          className="w-full rounded-xl border border-[#dce8c6] bg-white px-4 py-3 text-sm text-[#416b36] outline-none focus:border-[#8caf59]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#82936e]">
            총 {allArtists.length}명 · {artistFilter.size}명 선택됨
          </span>

          <button
            type="button"
            onClick={() => setArtistFilter(new Set())}
            className="rounded-lg border border-[#dce8c6] px-3 py-1.5 text-xs font-medium text-[#8caf59] hover:bg-[#f7f9f0]"
          >
            전체 선택 해제
          </button>
        </div>
      </div>

      {/* 가수 목록 */}
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
        {allArtists.filter((artist) =>
          artist.toLowerCase().includes(
            artistModalSearch.trim().toLowerCase()
          )
        ).length === 0 ? (
          <div className="py-12 text-center text-sm text-[#a0ad91]">
            검색 결과가 없습니다.
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-8">
            {allArtists
              .filter((artist) =>
                artist.toLowerCase().includes(
                  artistModalSearch.trim().toLowerCase()
                )
              )
              .map((artist) => {
                const selected = artistFilter.has(artist);

                return (
                  <button
                    key={artist}
                    type="button"
                    onClick={() =>
                      setArtistFilter((current) => {
                        const next = new Set(current);

                        if (next.has(artist)) {
                          next.delete(artist);
                        } else {
                          next.add(artist);
                        }

                        return next;
                      })
                    }
                    className={
                      selected
                        ? "rounded-lg border border-[#8caf59] bg-[#eaf2df] px-2 py-2 text-left text-xs font-semibold text-[#416b36] transition"
                        : "rounded-lg border border-[#e4eadb] bg-white px-2 py-2 text-left text-xs text-[#416b36] transition hover:border-[#a9c98b] hover:bg-[#f7f9f0]"
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate">
                        {artist}
                      </span>

                      {selected && (
                        <span className="shrink-0 text-[#8caf59]">
                          ✓
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 text-[10px] text-[#82936e]">
                      노래 {artistSongCounts.get(artist) ?? 0}곡
                    </p>
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {/* 하단 */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e4efd5] bg-white px-6 py-4">
        <span className="text-xs text-[#82936e]">
          {artistFilter.size === 0
            ? "전체 가수 표시"
            : `${artistFilter.size}명의 가수 선택`}
        </span>

        <button
          type="button"
          onClick={() => setArtistModalOpen(false)}
          className="rounded-xl bg-[#8caf59] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#739b45]"
        >
          선택 완료
        </button>
      </div>
    </div>
  </div>
)}

    </>
  );
}
