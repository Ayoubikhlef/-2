import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getPreviewInfo, type PreviewInfo } from './previewManifest';
import './TemplatePreviewMedia.css';

type Props = {
  slug: string;
  name: string;
  accent: string;
  /** Rendered when no poster/fullpage image exists. */
  fallback: React.ReactNode;
  /** Overlay rendered on top (e.g. 3D badge). */
  overlay?: React.ReactNode;
};

/**
 * Global playback cap: at most 2 preview videos decode at once. When a newly
 * wanted video takes a slot from an older one, the evicted card retries as
 * soon as a slot frees up (via the version subscription below), so cards never
 * get stuck on a frozen frame.
 */
const MAX_PLAYING = 2;
const activeVideos = new Set<HTMLVideoElement>();
const activeListeners = new Set<() => void>();
let activeVersion = 0;

function emitActiveChange() {
  activeVersion += 1;
  activeListeners.forEach((listener) => listener());
}
function subscribeActive(listener: () => void) {
  activeListeners.add(listener);
  return () => { activeListeners.delete(listener); };
}
function getActiveVersion() {
  return activeVersion;
}
function acquirePlaySlot(video: HTMLVideoElement) {
  if (activeVideos.has(video)) return;
  if (activeVideos.size >= MAX_PLAYING) {
    const oldest = activeVideos.values().next().value as HTMLVideoElement | undefined;
    if (oldest) {
      activeVideos.delete(oldest);
      try { oldest.pause(); } catch { /* ignore */ }
    }
  }
  activeVideos.add(video);
  emitActiveChange();
}
function releasePlaySlot(video: HTMLVideoElement | null) {
  if (video && activeVideos.delete(video)) emitActiveChange();
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

/**
 * True on phones/tablets (primary input is touch or there is no hover).
 * Hybrid touch laptops keep hover playback because `(hover: none)` is false
 * there — the old `maxTouchPoints > 0` check disabled hover for them.
 */
function useIsTouchPrimary() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: none), (pointer: coarse)');
    const update = () => setTouch(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return touch;
}

const EMPTY_INFO: PreviewInfo = {
  version: '',
  staticOnly: false,
  hasVideo: false,
  hasWebm: false,
  hasFullpage: false,
};

export function TemplatePreviewMedia({ slug, name, accent, fallback, overlay }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const fullImgRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [posterOk, setPosterOk] = useState(true);
  const [thumbOk, setThumbOk] = useState(true);
  const [fullOk, setFullOk] = useState(true);
  const [videoOk, setVideoOk] = useState(true);
  const [info, setInfo] = useState<PreviewInfo>(EMPTY_INFO);
  const [wantsPlay, setWantsPlay] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [nearView, setNearView] = useState(false);
  const [inView, setInView] = useState(false);
  const [hoverPlay, setHoverPlay] = useState(false);
  const [focusPlay, setFocusPlay] = useState(false);
  const [playBlocked, setPlayBlocked] = useState(false);
  const [scrollDistance, setScrollDistance] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const isTouch = useIsTouchPrimary();
  const activeTick = useSyncExternalStore(subscribeActive, getActiveVersion, getActiveVersion);
  // Latest desired state for async play() callbacks (they can resolve after
  // the pointer left / the card scrolled away).
  const wantsPlayRef = useRef(false);

  // Load manifest info (cache-busting version + which preview assets exist).
  useEffect(() => {
    let alive = true;
    setPosterOk(true);
    setThumbOk(true);
    setFullOk(true);
    setVideoOk(true);
    setInfo(EMPTY_INFO);
    setHoverPlay(false);
    setFocusPlay(false);
    setPlayBlocked(false);
    setInView(false);
    setIsPlaying(false);
    getPreviewInfo(slug).then((next) => { if (alive) setInfo(next); });
    return () => { alive = false; };
  }, [slug]);

  const suffix = info.version ? `?v=${encodeURIComponent(info.version)}` : '';
  const poster = `/previews/${slug}/poster.webp${suffix}`;
  const fullpage = `/previews/${slug}/fullpage.webp${suffix}`;
  const mp4 = `/previews/${slug}/preview.mp4${suffix}`;
  const webm = `/previews/${slug}/preview.webm${suffix}`;

  const canVideo = info.hasVideo && videoOk && !reducedMotion;
  const canFullpage = info.hasFullpage && fullOk && !reducedMotion;
  wantsPlayRef.current = wantsPlay;

  // Reset playback preferences whenever the manifest finishes loading or the
  // input mode changes so touch/hybrid devices settle on the right behaviour.
  useEffect(() => {
    if (!canVideo) setHoverPlay(false);
  }, [canVideo]);

  // Viewport observer: mounts the video slightly before it scrolls into view
  // (so playback can start almost immediately) and tracks >=55% visibility
  // for touch auto-play.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setNearView(true);
      setInView(true);
      return;
    }
    // Separate observers: rootMargin expands the intersection rectangle, so
    // using it for the visibility ratio makes cards up to 300px outside the
    // viewport count as fully visible and steal the 2 playback slots.
    const nearIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        // Unmount off-screen videos after they leave the 300px margin so a
        // long gallery does not keep hundreds of decoded video elements alive.
        setNearView(entry.isIntersecting);
      },
      { rootMargin: '300px 0px', threshold: 0 },
    );
    const viewIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(Boolean(entry.isIntersecting && entry.intersectionRatio >= 0.55));
      },
      { rootMargin: '0px', threshold: [0, 0.25, 0.55, 0.75, 1] },
    );
    nearIo.observe(el);
    viewIo.observe(el);
    return () => {
      nearIo.disconnect();
      viewIo.disconnect();
    };
  }, []);

  // Drive the desired playback state:
  // - touch devices: play the card when it is mostly visible
  // - mouse/trackpad (including hybrid touch laptops): play on hover/focus
  useEffect(() => {
    if (reducedMotion) {
      setWantsPlay(false);
      return;
    }
    if (info.staticOnly) {
      setWantsPlay(false);
      return;
    }
    if (isTouch) {
      setWantsPlay(inView);
      if (inView) setPlayBlocked(false);
    } else {
      setWantsPlay(hoverPlay || focusPlay);
      if (!hoverPlay && !focusPlay) setPlayBlocked(false);
    }
  }, [isTouch, inView, hoverPlay, focusPlay, reducedMotion, info.staticOnly]);

  // Mount the <video> once the card is near the viewport (or immediately on
  // first hover/focus) so the first play is not delayed by element creation.
  const shouldMountVideo =
    canVideo && (nearView || hoverPlay || focusPlay || wantsPlay);

  // Callback ref releases the global slot when the element unmounts and
  // resets local state when React swaps the node.
  const setVideoNode = useCallback((node: HTMLVideoElement | null) => {
    if (node) {
      videoRef.current = node;
      return;
    }
    const old = videoRef.current;
    if (old) releasePlaySlot(old);
    videoRef.current = null;
  }, []);

  // Pause + rewind when the card stops wanting playback.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!wantsPlay || !canVideo) {
      if (!video.paused) {
        try { video.pause(); } catch { /* ignore */ }
      }
      releasePlaySlot(video);
      setIsPlaying(false);
      if (video.currentTime > 0.05) {
        try { video.currentTime = 0; } catch { /* ignore */ }
      }
    }
  }, [wantsPlay, canVideo, shouldMountVideo]);

  // Play (or wait for a free slot), and retry whenever slots change.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !wantsPlay || !canVideo || playBlocked) return;
    const startPlayback = () => {
      const p = video.play();
      if (!p || typeof p.then !== 'function') return;
      p.then(() => {
        if (videoRef.current === video && wantsPlayRef.current) setIsPlaying(true);
      }).catch((error) => {
        releasePlaySlot(video);
        if (videoRef.current === video) setIsPlaying(false);
        // AbortError just means the card stopped wanting playback while the
        // play promise was pending: not an autoplay block. Only a real
        // refusal should disable retries until the next interaction.
        if (error?.name === 'AbortError' || !wantsPlayRef.current) return;
        setPlayBlocked(true);
      });
    };
    if (activeVideos.has(video)) {
      if (video.paused) startPlayback();
      return;
    }
    if (activeVideos.size >= MAX_PLAYING) return;
    acquirePlaySlot(video);
    startPlayback();
  }, [wantsPlay, canVideo, shouldMountVideo, playBlocked, activeTick]);

  // Full-page fallback scroll distance (used only when a video is missing or
  // fails to load). Recompute on layout changes.
  useEffect(() => {
    if (!canFullpage || canVideo) return;
    const compute = () => {
      const img = fullImgRef.current;
      const box = boxRef.current;
      if (!img || !box || !img.naturalWidth || !img.naturalHeight) return;
      const scaledHeight = img.naturalHeight * (box.clientWidth / img.naturalWidth);
      setScrollDistance(Math.max(0, Math.ceil(scaledHeight - box.clientHeight)));
    };
    compute();
    const img = fullImgRef.current;
    let ro: ResizeObserver | undefined;
    if (img && img.complete) compute();
    if (typeof ResizeObserver !== 'undefined' && boxRef.current) {
      ro = new ResizeObserver(compute);
      ro.observe(boxRef.current);
    }
    window.addEventListener('resize', compute);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, [canFullpage, canVideo, fullOk, info.version]);

  const onPointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || reducedMotion) return;
    setPlayBlocked(false);
    setHoverPlay(true);
  };
  const onPointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    setHoverPlay(false);
  };
  const onFocus = () => {
    if (reducedMotion) return;
    setPlayBlocked(false);
    setFocusPlay(true);
  };
  const onBlur = () => setFocusPlay(false);

  // Only mount the video near the viewport (or immediately on interaction);
  // mounting every gallery card at once would fetch/decode dozens of clips.
  const showVideo = shouldMountVideo;
  const showFullpageFallback = canFullpage && !canVideo;
  const staticThumb = `/thumbs/${slug}.webp${suffix}`;
  const showUltimateFallback =
    !posterOk && !thumbOk &&
    (info.staticOnly || (!info.hasVideo && !info.hasFullpage) || (!videoOk && !fullOk));

  return (
    <div
      ref={boxRef}
      className="template-preview-media group/media relative aspect-[5/4] w-full overflow-hidden bg-slate-100"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {/* Base image: existing thumb (always present) with poster upgrade when available. */}
      <img
        src={posterOk ? poster : staticThumb}
        alt={`Preview of ${name} template`}
        width={960}
        height={600}
        loading="lazy"
        decoding="async"
        onError={(e) => {
          if (posterOk) { setPosterOk(false); return; }
          if (thumbOk) { setThumbOk(false); return; }
          e.currentTarget.style.display = 'none';
        }}
        className={`absolute inset-0 h-full w-full object-cover object-top transition-[opacity,transform] duration-300 ease-out ${
          isPlaying ? 'opacity-0' : 'opacity-100 scale-100 group-hover/media:scale-[1.015]'
        }`}
      />

      {/* Video preview (mounted near the viewport; plays on hover/focus or touch in-view). */}
      {showVideo && (
        <video
          ref={setVideoNode}
          muted
          loop
          playsInline
          preload={nearView ? 'auto' : 'metadata'}
          disablePictureInPicture
          disableRemotePlayback
          aria-label={`Scrolling preview of ${name} template`}
          onError={() => { setVideoOk(false); setIsPlaying(false); releasePlaySlot(videoRef.current); }}
          onPlaying={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-200 ease-out ${
            isPlaying ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {info.hasWebm && <source src={webm} type="video/webm" />}
          <source src={mp4} type="video/mp4" />
        </video>
      )}

      {/* CSS fallback when no video: scroll the full-page screenshot on hover/touch. */}
      {showFullpageFallback && (
        <div
          className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 ${
            wantsPlay ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        >
          <img
            ref={fullImgRef}
            src={fullpage}
            alt=""
            loading="lazy"
            decoding="async"
            onLoad={() => {
              const img = fullImgRef.current;
              const box = boxRef.current;
              if (img && box && img.naturalWidth) {
                const scaledHeight = img.naturalHeight * (box.clientWidth / img.naturalWidth);
                setScrollDistance(Math.max(0, Math.ceil(scaledHeight - box.clientHeight)));
              }
            }}
            onError={() => setFullOk(false)}
            className={`template-fullpage-scroll w-full h-auto object-cover object-top ${wantsPlay ? 'is-scrolling' : ''}`}
            style={{ ['--preview-scroll-distance' as string]: `${scrollDistance}px` }}
          />
        </div>
      )}

      {/* Ultimate fallback when nothing loads. */}
      {showUltimateFallback && (
        <div className="absolute inset-0">{fallback}</div>
      )}

      {overlay}
      {/* Accent hint line */}
      <span
        className="pointer-events-none absolute bottom-0 inset-x-0 h-0.5 origin-left scale-x-0 transition-transform duration-500 group-hover/media:scale-x-100"
        style={{ backgroundColor: accent }}
      />
    </div>
  );
}
