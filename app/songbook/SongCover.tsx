"use client";

import { useState } from "react";
import styles from "./songbook-layout.module.css";

export default function SongCover({ url, title }: { url?: string | null; title: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  return url && failedUrl !== url ? (
    <img src={url} alt={`${title} 앨범 표지`} loading="lazy" decoding="async" onError={() => setFailedUrl(url)} className={styles.coverImage} />
  ) : (
    <div className={styles.placeholder} aria-label="앨범 표지 없음"><span aria-hidden="true">♫</span><small>표지 없음</small></div>
  );
}
