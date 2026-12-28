export type PreviewManifestEntry = {
  hash?: string;
  duration?: string;
  updatedAt?: string;
  /** Poster-only preview; skip video/full-page requests when true. */
  staticOnly?: boolean;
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

export async function getPreviewInfo(slug: string): Promise<{ version: string; staticOnly: boolean }> {
  const manifest = await loadPreviewManifest();
  const entry = manifest?.[slug];
  return {
    version: entry?.hash ? String(entry.hash) : '',
    staticOnly: Boolean(entry?.staticOnly),
  };
}

export async function getPreviewVersion(slug: string): Promise<string> {
  return (await getPreviewInfo(slug)).version;
}
