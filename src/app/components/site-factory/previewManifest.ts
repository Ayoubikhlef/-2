export type PreviewManifestEntry = {
  hash?: string;
  duration?: string;
  updatedAt?: string;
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

export async function getPreviewVersion(slug: string): Promise<string> {
  const manifest = await loadPreviewManifest();
  const entry = manifest?.[slug];
  return entry?.hash ? String(entry.hash) : '';
}
