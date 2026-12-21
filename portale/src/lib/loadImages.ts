export type LoadedPhotos = {
  urls: Record<string, string>;
  objectUrls: string[];
};

type FetchResult = {
  key: string;
  res: Response | null;
  length: number | null;
};

/**
 * Fetches every photo with a ReadableStream reader, reports byte progress
 * against Content-Length (or finished files when any length is missing),
 * turns each into an object URL and waits for img.decode() before using it.
 * A photo that fails is logged and falls back to its original URL so the
 * intro can still play.
 */
export async function loadImages(
  sources: Record<string, string>,
  onProgress: (fraction: number) => void,
): Promise<LoadedPhotos> {
  const entries = Object.entries(sources);
  const urls: Record<string, string> = {};
  const objectUrls: string[] = [];

  const fetched: FetchResult[] = await Promise.all(
    entries.map(async ([key, url]) => {
      try {
        const res = await fetch(url);
        if (!res.ok) {
          console.error(`[Portale] Could not fetch ${url}: ${res.status}`);
          return { key, res: null, length: null };
        }
        const header = res.headers.get('content-length');
        const parsed = header !== null ? Number(header) : NaN;
        return { key, res, length: Number.isFinite(parsed) && parsed > 0 ? parsed : null };
      } catch (error) {
        console.error(`[Portale] Could not fetch ${url}`, error);
        return { key, res: null, length: null };
      }
    }),
  );

  const hasLengths = fetched.every((item) => item.res === null || item.length !== null);
  const totalBytes = hasLengths
    ? fetched.reduce((sum, item) => sum + (item.res ? item.length || 0 : 0), 0)
    : 0;
  let bytesBefore = 0;
  let loadedBytes = 0;
  let finishedFiles = 0;

  const report = () => {
    if (hasLengths && totalBytes > 0) {
      onProgress(Math.min(1, loadedBytes / totalBytes));
    } else {
      onProgress(Math.min(1, finishedFiles / entries.length));
    }
  };

  for (const item of fetched) {
    const originalUrl = sources[item.key];
    if (!item.res || !item.res.body) {
      urls[item.key] = originalUrl;
      if (hasLengths) {
        loadedBytes = bytesBefore + (item.length || 0);
        bytesBefore = loadedBytes;
      }
      finishedFiles += 1;
      report();
      continue;
    }

    try {
      const reader = item.res.body.getReader();
      const chunks: Uint8Array[] = [];
      let fileBytes = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        chunks.push(value);
        fileBytes += value.byteLength;
        if (hasLengths) {
          loadedBytes = bytesBefore + fileBytes;
          report();
        }
      }
      const blob = new Blob(chunks as BlobPart[], {
        type: item.res.headers.get('content-type') || 'image/webp',
      });
      const objectUrl = URL.createObjectURL(blob);
      objectUrls.push(objectUrl);

      const img = new Image();
      img.src = objectUrl;
      await img.decode();
      urls[item.key] = objectUrl;
    } catch (error) {
      console.error(`[Portale] Could not load ${originalUrl}`, error);
      urls[item.key] = originalUrl;
    }

    if (hasLengths) {
      loadedBytes = bytesBefore + (item.length || 0);
      bytesBefore = loadedBytes;
    }
    finishedFiles += 1;
    report();
  }

  onProgress(1);
  return { urls, objectUrls };
}
