
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!
);

const BUGS_API = "https://m.bugs.co.kr/api/getSearchList";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36";

type CoverResult = {
  url: string;
  source: "bugs" | "youtube";
};

function normalize(value: string) {
  return String(value || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function compact(value: string) {
  return normalize(value).replace(/\s/g, "");
}

function compactAll(value: string) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

/* =====================================================
   가수 별칭
===================================================== */

const ARTIST_ALIASES: Record<string, string[]> = {
  "소유": ["soyou", "so you"],
  "정기고": ["junggigo", "jung gi go", "jung ki go"],
  "릴보이": ["lil boi", "lilboi"],
  "에스파": ["aespa"],
  "아이유": ["iu"],
  "태연": ["taeyeon", "tae yeon"],
  "백예린": ["yerin baek"],
  "지코": ["zico"],
  "청하": ["chungha"],
  "화사": ["hwasa"],
  "제니": ["jennie"],
  "로제": ["rosé", "rose"],
  "방탄소년단": ["bts"],
  "정국": ["jungkook"],
  "뷔": ["v", "taehyung"],
  "지민": ["jimin"],
  "악뮤": ["akmu", "악동뮤지션"],
  "볼빨간사춘기": ["bol4"],
  "허니웍스": ["honeyworks", "honey works"],
};

function getArtistAliases(value: string) {
  const aliases = new Set<string>();
  const original = String(value || "").trim();

  if (!original) return [];

  aliases.add(compactAll(original));

  const matches = original.matchAll(/\(([^)]+)\)/g);

  for (const match of matches) {
    if (match[1]) {
      aliases.add(compactAll(match[1]));
    }
  }

  const base = original.replace(/\([^)]*\)/g, " ");
  aliases.add(compactAll(base));

  for (const [korean, alternatives] of Object.entries(
    ARTIST_ALIASES
  )) {
    const normalizedKorean = compactAll(korean);

    if (
      [...aliases].some(
        (alias) =>
          alias === normalizedKorean ||
          alternatives.some(
            (alternative) =>
              alias === compactAll(alternative)
          )
      )
    ) {
      aliases.add(normalizedKorean);

      for (const alternative of alternatives) {
        aliases.add(compactAll(alternative));
      }
    }
  }

  return [...aliases].filter(Boolean);
}

function splitArtists(value: string) {
  return String(value || "")
    .split(/[,，&＆+＋/／]|(?:\s+x\s+)/i)
    .map((artist) => artist.trim())
    .filter(Boolean);
}

function similarity(a: string, b: string) {
  const aa = compact(a);
  const bb = compact(b);

  if (!aa || !bb) return 0;
  if (aa === bb) return 1;

  if (aa.includes(bb) || bb.includes(aa)) {
    return Math.min(
      0.98,
      Math.min(aa.length, bb.length) /
        Math.max(aa.length, bb.length) +
        0.15
    );
  }

  const previous = Array.from(
    { length: bb.length + 1 },
    (_, i) => i
  );

  for (let i = 1; i <= aa.length; i++) {
    const current = [i];

    for (let j = 1; j <= bb.length; j++) {
      const cost = aa[i - 1] === bb[j - 1] ? 0 : 1;

      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost
      );
    }

    for (let j = 0; j <= bb.length; j++) {
      previous[j] = current[j];
    }
  }

  return (
    1 -
    previous[bb.length] /
      Math.max(aa.length, bb.length)
  );
}

function artistSimilarity(a: string, b: string) {
  const aliasesA = getArtistAliases(a);
  const aliasesB = getArtistAliases(b);

  let best = 0;

  for (const aa of aliasesA) {
    for (const bb of aliasesB) {
      best = Math.max(best, similarity(aa, bb));
    }
  }

  return best;
}

function artistCoverage(
  requestedArtist: string,
  candidateText: string
) {
  const requestedArtists = splitArtists(requestedArtist);
  const candidate = compactAll(candidateText);

  if (!requestedArtists.length || !candidate) {
    return 0;
  }

  let matched = 0;

  for (const artist of requestedArtists) {
    const aliases = getArtistAliases(artist);

    const found = aliases.some(
      (alias) => alias.length >= 2 && candidate.includes(alias)
    );

    if (found) matched += 1;
  }

  return matched / requestedArtists.length;
}

/* =====================================================
   곡 제목 별칭
===================================================== */

const TITLE_ALIASES: Record<string, string[]> = {
  "팬서비스": ["ファンサ", "fan service", "fansa"],
};

function getTitleAliases(value: string) {
  const aliases = new Set<string>();
  const original = String(value || "").trim();

  if (!original) return [];

  aliases.add(original);

  const normalized = compactAll(original);

  for (const [title, alternatives] of Object.entries(
    TITLE_ALIASES
  )) {
    const normalizedTitle = compactAll(title);
    const normalizedAlternatives = alternatives.map(
      compactAll
    );

    if (
      normalized === normalizedTitle ||
      normalizedAlternatives.includes(normalized)
    ) {
      aliases.add(title);

      for (const alternative of alternatives) {
        aliases.add(alternative);
      }
    }
  }

  return [...aliases].filter(Boolean);
}

function titleMatchScore(
  candidateTitle: string,
  requestedTitle: string
) {
  const candidate = compactAll(candidateTitle);
  const requestedAliases = getTitleAliases(requestedTitle);

  if (!candidate || !requestedAliases.length) return 0;

  let best = 0;

  for (const alias of requestedAliases) {
    const normalizedAlias = compactAll(alias);

    if (!normalizedAlias) continue;

    if (candidate === normalizedAlias) {
      best = Math.max(best, 1);
    } else if (candidate.includes(normalizedAlias)) {
      best = Math.max(best, 0.98);
    } else if (normalizedAlias.includes(candidate)) {
      best = Math.max(best, 0.85);
    } else {
      best = Math.max(
        best,
        similarity(candidateTitle, alias)
      );
    }
  }

  return best;
}

/* =====================================================
   공통 fetch
===================================================== */

async function fetchWithTimeout(
  url: string,
  timeout = 10000
) {
  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    timeout
  );

  try {
    return await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json,text/plain,*/*",
        Referer: "https://m.bugs.co.kr/",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

/* =====================================================
   Bugs 검색
===================================================== */

async function fetchBugsList(query: string) {
  const url =
    `${BUGS_API}?type=track` +
    `&query=${encodeURIComponent(query)}` +
    `&page=1&size=50`;

  const response = await fetchWithTimeout(url, 12000);

  if (!response.ok) {
    throw new Error(`Bugs API HTTP ${response.status}`);
  }

  const data = await response.json();

  return Array.isArray(data?.list) ? data.list : [];
}

function getBugsArtist(item: any) {
  const artists = Array.isArray(item?.artists)
    ? item.artists
    : [];

  return artists
    .map((artist: any) => artist?.artist_nm || "")
    .filter(Boolean)
    .join(", ");
}

function getBugsAlbumImage(albumId: string) {
  const folder = albumId.slice(0, -2);

  return (
    `https://image.bugsm.co.kr/album/images/1000/` +
    `${folder}/${albumId}.jpg`
  );
}

function isBugsMr(item: any) {
  const text = normalize(
    `${item?.track_title || ""} ${item?.album?.title || ""} ${getBugsArtist(item)}`
  );

  const blockedWords = [
    "mr",
    "반주",
    "노래방",
    "karaoke",
    "멜로디",
    "inst",
    "instrumental",
  ];

  return blockedWords.some((word) =>
    text.includes(normalize(word))
  );
}

function selectBugsCandidate(
  list: any[],
  title: string,
  artist: string
): CoverResult | null {
  const candidates = list
    .map((item: any) => {
      const bugsTitle = item?.track_title || "";
      const bugsArtist = getBugsArtist(item);

      const albumId = String(
        item?.album?.album_id || ""
      );

      if (
        !bugsTitle ||
        !albumId ||
        !/^\d+$/.test(albumId) ||
        isBugsMr(item)
      ) {
        return null;
      }

      const titleScore = titleMatchScore(
        bugsTitle,
        title
      );

      const artistFieldScore = artistCoverage(
        artist,
        bugsArtist
      );

      const artistTitleScore = artistCoverage(
        artist,
        bugsTitle
      );

      const artistScore = Math.max(
        artistFieldScore,
        artistTitleScore
      );

      const score =
        titleScore * 0.65 +
        artistScore * 0.35;

      return {
        title: bugsTitle,
        artist: bugsArtist,
        albumId,
        albumTitle: item?.album?.title || "",
        titleScore,
        artistScore,
        score,
      };
    })
    .filter(Boolean)
    .sort(
      (a: any, b: any) => b.score - a.score
    );

  console.log(
    "[cover] Bugs 후보:",
    candidates.slice(0, 5)
  );

  const best = candidates.find(
    (candidate: any) =>
      candidate.titleScore >= 0.65 &&
      candidate.artistScore >= 0.5
  ) as any;

  if (!best) return null;

  const imageUrl = getBugsAlbumImage(best.albumId);

  console.log(
    "[cover] Bugs 선택:",
    best.title,
    best.artist,
    best.albumId,
    imageUrl
  );

  return {
    url: imageUrl,
    source: "bugs",
  };
}

async function searchBugs(
  title: string,
  artist: string
): Promise<CoverResult | null> {
  try {
    const firstList = await fetchBugsList(
      `${title} ${artist}`
    );

    console.log(
      "[cover] Bugs 1차 검색 결과:",
      firstList.length
    );

    const firstResult = selectBugsCandidate(
      firstList,
      title,
      artist
    );

    if (firstResult) return firstResult;

    const secondList = await fetchBugsList(title);

    console.log(
      "[cover] Bugs 제목 검색 결과:",
      secondList.length
    );

    const secondResult = selectBugsCandidate(
      secondList,
      title,
      artist
    );

    if (secondResult) return secondResult;

    console.log(
      "[cover] 일치하는 Bugs 결과 없음:",
      title,
      artist
    );

    return null;
  } catch (error) {
    console.error("[cover] Bugs API 오류:", error);
    return null;
  }
}

/* =====================================================
   YouTube 검색
===================================================== */

function buildYouTubeQueries(
  title: string,
  artist: string
) {
  const queries = new Set<string>();

  const originalTitle = title.trim();
  const originalArtist = artist.trim();

  // 괄호 안의 표기를 제거한 가수명
  const cleanArtist = originalArtist
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // 괄호 안의 표기 추출
  const parentheticalArtists = [
    ...originalArtist.matchAll(/\(([^)]+)\)/g),
  ]
    .map((match) => match[1].trim())
    .filter(Boolean);

  // 1. 제목만 검색: 가수명이 검색을 방해하지 않도록 우선 확보
  queries.add(originalTitle);

  // 2. 제목 + 괄호 제거 가수명
  if (cleanArtist) {
    queries.add(`${originalTitle} ${cleanArtist}`);
  }

  // 3. 제목 + 원래 가수명
  if (originalArtist) {
    queries.add(`${originalTitle} ${originalArtist}`);
  }

  // 4. 제목 + 괄호 안 가수명
  for (const name of parentheticalArtists) {
    queries.add(`${originalTitle} ${name}`);
  }

  // 5. 제목 별칭 + 가수명
  for (const titleAlias of getTitleAliases(originalTitle)) {
    if (titleAlias !== originalTitle) {
      queries.add(
        cleanArtist
          ? `${titleAlias} ${cleanArtist}`
          : titleAlias
      );
    }
  }

  // 6. 제목 + 등록된 가수 별칭
  for (const artistAlias of getArtistAliases(originalArtist)) {
    if (
      artistAlias &&
      artistAlias !== compactAll(originalArtist) &&
      artistAlias.length >= 2
    ) {
      queries.add(`${originalTitle} ${artistAlias}`);
    }
  }

  return [...queries]
    .map((query) => query.trim())
    .filter(Boolean)
    .slice(0, 5);
}

async function searchYouTube(
  title: string,
  artist: string
): Promise<CoverResult | null> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    console.error("[cover] YOUTUBE_API_KEY 없음");
    return null;
  }

  try {
    const queries = buildYouTubeQueries(title, artist);

    console.log(
      "[cover] YouTube 검색어:",
      queries
    );

    const allItems: any[] = [];
    const seenIds = new Set<string>();

    let apiErrorOccurred = false;

    for (const searchQuery of queries) {
      const url =
        "https://www.googleapis.com/youtube/v3/search" +
        `?part=snippet&type=video&maxResults=10` +
        `&regionCode=KR&relevanceLanguage=ko` +
        `&q=${encodeURIComponent(searchQuery)}` +
        `&key=${encodeURIComponent(apiKey)}`;

      let response: Response;

      try {
        response = await fetchWithTimeout(url, 12000);
      } catch (error) {
        apiErrorOccurred = true;

        console.error(
          "[cover] YouTube 요청 실패:",
          {
            query: searchQuery,
            error:
              error instanceof Error
                ? error.message
                : error,
          }
        );

        continue;
      }

      if (!response.ok) {
        apiErrorOccurred = true;

        const errorText = await response.text();

        let errorDetail: any = errorText;

        try {
          errorDetail = JSON.parse(errorText);
        } catch {
          // JSON이 아닌 응답은 문자열 그대로 출력
        }

        console.error(
          "[cover] YouTube API HTTP 오류:",
          {
            query: searchQuery,
            status: response.status,
            statusText: response.statusText,
            detail: errorDetail,
          }
        );

        if (response.status === 403) {
          console.error(
            "[cover] YouTube API 403: API 키, YouTube Data API 활성화 여부, 할당량 및 키 제한을 확인해야 합니다."
          );
          break;
        }

        continue;
      }

      let data: any;

      try {
        data = await response.json();
      } catch (error) {
        apiErrorOccurred = true;

        console.error(
          "[cover] YouTube JSON 파싱 실패:",
          searchQuery,
          error
        );

        continue;
      }

      const items = Array.isArray(data?.items)
        ? data.items
        : [];

      console.log(
        "[cover] YouTube 응답 정보:",
        {
          query: searchQuery,
          httpStatus: response.status,
          regionCode: data?.regionCode,
          totalResults: data?.pageInfo?.totalResults,
          resultsPerPage: data?.pageInfo?.resultsPerPage,
          itemCount: items.length,
          error: data?.error || null,
        }
      );

      for (const item of items) {
        const videoId = item?.id?.videoId;

        if (!videoId || seenIds.has(videoId)) {
          continue;
        }

        seenIds.add(videoId);
        allItems.push(item);
      }

      // 후보가 충분히 모이면 검색 종료
      if (allItems.length >= 20) break;
    }

    console.log(
      "[cover] YouTube 전체 검색 결과:",
      {
        count: allItems.length,
        apiErrorOccurred,
      }
    );

    if (allItems.length === 0) {
      console.error(
        "[cover] YouTube 검색 결과가 없습니다.",
        apiErrorOccurred
          ? "API 요청 또는 응답 오류 로그를 확인하세요."
          : "API는 정상 응답했지만 검색 결과가 0개입니다."
      );

      return null;
    }

    const badWords = [
      "reaction",
      "리액션",
      "cover",
      "커버",
      "karaoke",
      "노래방",
      "fancam",
      "직캠",
      "shorts",
      "playlist",
      "플레이리스트",
      "tutorial",
      "강좌",
      "가사",
      "lyrics",
      "instrumental",
      "inst",
      "mr",
      "반주",
    ];

    const candidates = allItems
      .map((item: any) => {
        const videoTitle =
          item?.snippet?.title || "";

        const channel =
          item?.snippet?.channelTitle || "";

        const titleScore = titleMatchScore(
          videoTitle,
          title
        );

        const artistTitleScore = artistCoverage(
          artist,
          videoTitle
        );

        const artistChannelScore = artistCoverage(
          artist,
          channel
        );

        let score =
          titleScore * 0.55 +
          artistTitleScore * 0.35 +
          artistChannelScore * 0.1;

        const combined = normalize(
          `${videoTitle} ${channel}`
        );

        const blocked = badWords.some((word) =>
          combined.includes(normalize(word))
        );

        const official =
          combined.includes("official") ||
          combined.includes("공식") ||
          combined.includes("m v") ||
          combined.includes("mv");

        if (official) score += 0.15;
        if (blocked) score -= 0.5;

        return {
          item,
          videoTitle,
          channel,
          score,
          titleScore,
          artistTitleScore,
          artistChannelScore,
          blocked,
          official,
        };
      })
      .sort(
        (a: any, b: any) => b.score - a.score
      );

    console.log(
      "[cover] YouTube 후보:",
      candidates.slice(0, 10).map(
        (candidate: any) => ({
          title: candidate.videoTitle,
          channel: candidate.channel,
          score: Number(candidate.score.toFixed(3)),
          titleScore: Number(
            candidate.titleScore.toFixed(3)
          ),
          artistTitleScore: Number(
            candidate.artistTitleScore.toFixed(3)
          ),
          artistChannelScore: Number(
            candidate.artistChannelScore.toFixed(3)
          ),
          blocked: candidate.blocked,
          official: candidate.official,
        })
      )
    );

    const best = candidates.find(
      (candidate: any) =>
        !candidate.blocked &&
        candidate.titleScore >= 0.7 &&
        Math.max(
          candidate.artistTitleScore,
          candidate.artistChannelScore
        ) >= 0.5 &&
        candidate.score >= 0.65
    );

    if (!best) {
      console.log(
        "[cover] YouTube 일치 결과 없음"
      );
      return null;
    }

    const thumbnails =
      best.item?.snippet?.thumbnails;

    const imageUrl =
      thumbnails?.maxres?.url ||
      thumbnails?.standard?.url ||
      thumbnails?.high?.url ||
      thumbnails?.medium?.url ||
      thumbnails?.default?.url;

    if (!imageUrl) {
      console.log(
        "[cover] YouTube 선택 영상에 썸네일 없음"
      );
      return null;
    }

    console.log(
      "[cover] YouTube 선택:",
      best.videoTitle,
      best.channel,
      best.score
    );

    return {
      url: imageUrl,
      source: "youtube",
    };
  } catch (error) {
    console.error("[cover] YouTube 검색 오류:", error);
    return null;
  }
}

/* =====================================================
   POST
===================================================== */

export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        {
          status: "unauthorized",
          message: "관리자 권한이 필요합니다.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const songId = Number(body?.songId);

    if (
      !Number.isInteger(songId) ||
      songId <= 0
    ) {
      return NextResponse.json(
        {
          status: "error",
          message: "올바른 songId가 필요합니다.",
        },
        { status: 400 }
      );
    }

    const {
      data: song,
      error: songError,
    } = await supabaseAdmin
      .from("songs")
      .select("id,title,artist,cover_url")
      .eq("id", songId)
      .single();

    if (songError || !song) {
      return NextResponse.json(
        {
          status: "error",
          message: "노래를 찾을 수 없습니다.",
        },
        { status: 404 }
      );
    }

    if (song.cover_url) {
      return NextResponse.json({
        status: "already_exists",
        coverUrl: song.cover_url,
      });
    }

    console.log(
      "[cover] 검색 시작:",
      song.title,
      song.artist
    );

    // 1순위: Bugs
    let result = await searchBugs(
      song.title,
      song.artist
    );

    // 2순위: Bugs 실패 시 YouTube
    if (!result) {
      result = await searchYouTube(
        song.title,
        song.artist
      );
    }

    if (!result) {
      return NextResponse.json({
        status: "not_found",
        message:
          "Bugs와 YouTube에서 표지를 찾지 못했습니다.",
      });
    }

    const { error: updateError } =
      await supabaseAdmin
        .from("songs")
        .update({
          cover_url: result.url,
        })
        .eq("id", songId);

    if (updateError) {
      console.error(
        "[cover] DB 저장 실패:",
        updateError
      );

      return NextResponse.json(
        {
          status: "error",
          message: "커버 저장에 실패했습니다.",
        },
        { status: 500 }
      );
    }

    console.log(
      `[cover] 저장 완료 (${result.source}):`,
      song.title,
      result.url
    );

    return NextResponse.json({
      status: "updated",
      coverUrl: result.url,
      source: result.source,
    });
  } catch (error) {
    console.error("[cover] API 오류:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "커버 검색 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
