export type PlayCounts = { byId: Record<string, number>; byName: Record<string, number> };
export function songNameKey(title: unknown, artist: unknown) {
  return JSON.stringify([String(title ?? '').trim().toLowerCase(), String(artist ?? '').trim().toLowerCase()]);
}
export function getPlayCount(counts: PlayCounts, song: { id: string | number; title?: string; artist?: string }): number {
  return (counts.byId[String(song.id)] ?? 0) + (counts.byName[songNameKey(song.title, song.artist)] ?? 0);
}
