export type SoopChatMessage = {
  message?: string;
  userId?: string;
  userNickname?: string;
};

export type SoopChatSdk = {
  setAuth: (token: string) => void;
  connect: () => Promise<unknown> | void;
  disconnect: () => void;
  getRoomInfo: () => Promise<{ chatNumber: number; bjId: string }>;
  handleMessageReceived: (
    callback: (action: string, message: SoopChatMessage) => void
  ) => void;
  handleChatClosed: (callback: () => void) => void;
  handleError: (callback: (code: string, message: string) => void) => void;
};

export type SongCategory = {
  id: number;
  name: string;
  position: number;
};

export const getSoopSdkGlobal = () =>
  (window as Window & {
    SOOP?: { ChatSDK: new (clientId: string) => SoopChatSdk };
  }).SOOP;

export const parseCategories = (value: unknown): string[] =>
  String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const getYoutubeEmbedUrl = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    let videoId = "";

    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.slice(1);
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId =
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] ||
        "";
    }

    return videoId
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
};
