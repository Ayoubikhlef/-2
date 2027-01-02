export type PreviewManifestEntry = {
  hash?: string;
  duration?: string;
  updatedAt?: string;
  /** Legacy: poster-only preview; skip video/full-page requests when true. */
  staticOnly?: boolean;
  /** Compact preview (MP4 only, no full-page screenshot pass). */
  compact?: boolean;
  /** Whether preview.webm exists. Defaults to true for legacy entries. */
  webm?: boolean;
  /** Whether a tall fullpage.webp exists. Defaults to true for legacy entries. */
  fullpage?: boolean;
};

export type PreviewInfo = {
  version: string;
  /** True when there is no moving preview (legacy poster-only entry). */
  staticOnly: boolean;
  /** True when a video preview exists for this template. */
  hasVideo: boolean;
  /** True when preview.webm should be requested (falls back to MP4). */
  hasWebm: boolean;
  /** True when fullpage.webp should be used as a fallback. */
  hasFullpage: boolean;
};

let manifestPromise: Promise<Record<string, PreviewManifestEntry>> | null = null;

export function loadPreviewManifest(): Promise<Record<string, PreviewManifestEntry>> {
  if (typeof window === 'undefined') return Promise.resolve({});
  if (!manifestPromise) {
    manifestPromise = fetch('/previews/manifest.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : {}))
      .catch(() => ({}));
  }
  return manifestPromise;
}

export async function getPreviewInfo(slug: string): Promise<PreviewInfo> {
  const manifest = await loadPreviewManifest();
  const entry = manifest?.[slug];
  const hasEntry = Boolean(entry && entry.hash);
  const staticOnly = Boolean(entry?.staticOnly);
  return {
    version: entry?.hash ? String(entry.hash) : '',
    staticOnly,
    hasVideo: hasEntry && !staticOnly,
    hasWebm: hasEntry && !staticOnly && entry?.webm !== false,
    hasFullpage: hasEntry && !staticOnly && entry?.fullpage !== false,
  };
}

export async function getPreviewVersion(slug: string): Promise<string> {
  return (await getPreviewInfo(slug)).version;
}
