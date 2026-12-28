import { useEffect, useRef, useState } from 'react';
import { getPreviewInfo } from './previewManifest';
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
 * Global cap: at most 2 preview videos play at once (touch/auto-play scenarios).
 * Hover play also respects this to avoid sudden decode spikes.
 */
const activeVideos = new Set<HTMLVideoElement>();
const MAX_PLAYING = 2;
function requestPlay(video: HTMLVideoElement) {
  if (activeVideos.has(video)) return;
  if (activeVideos.size >= MAX_PLAYING) {
    const oldest = activeVideos.values().next().value as HTMLVideoElement | undefined;
    if (oldest) {
      oldest.pause();
      activeVideos.delete(oldest);
    }
  }
  activeVideos.add(video);
}
function releasePlay(video: HTMLVideoElement | null) {
  if (video) activeVideos.delete(video);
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
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function useIsTouchDevice() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: none), (pointer: coarse)');
    const update = () => setTouch(mq.matches || navigator.maxTouchPoints > 0);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return touch;
}

export function TemplatePreviewMedia({ slug, name, accent, fallback, overlay }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [posterOk, setPosterOk] = useState(true);
  const [thumbOk, setThumbOk] = useState(true);
  const [fullOk, setFullOk] = useState(true);
  const [videoOk, setVideoOk] = useState(true);
  const [staticOnly, setStaticOnly] = useState(true);
  const [videoMounted, setVideoMounted] = useState(false);
  const [wantsPlay, setWantsPlay] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  const [scrollDistance, setScrollDistance] = useState(0);
  const [version, setVersion] = useState('');
  const reducedMotion = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();

  // Cache-bust preview media when the manifest hash changes after a regeneration.
  useEffect(() => {
    let alive = true;
    setVersion('');
    setStaticOnly(true);
    setPosterOk(true);
    setThumbOk(true);
    setFullOk(true);
    setVideoOk(true);
    getPreviewInfo(slug).then((info) => {
      if (!alive) return;
      setVersion(info.version);
      setStaticOnly(info.staticOnly);
    });
    return () => { alive = false; };
  }, [slug]);

  const suffix = version ? `?v=${encodeURIComponent(version)}` : '';
  const poster = `/previews/${slug}/poster.webp${suffix}`;
  const fullpage = `/previews/${slug}/fullpage.webp${suffix}`;
  const mp4 = `/previews/${slug}/preview.mp4${suffix}`;
  const webm = `/previews/${slug}/preview.webm${suffix}`;

  // Touch: play when ~60% visible, pause when it leaves.
  useEffect(() => {
    if (!isTouch || reducedMotion) return;
    const el = boxRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInView(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.6));
      },
      { threshold: [0, 0.6, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isTouch, reducedMotion]);

  useEffect(() => {
    if (!isTouch || reducedMotion) return;
    setWantsPlay(inView);
  }, [isTouch, inView, reducedMotion]);

  // Mount video sources once we first want playback (lazy-load).
  useEffect(() => {
    if (wantsPlay && videoOk && !reducedMotion && !staticOnly) setVideoMounted(true);
  }, [wantsPlay, videoOk, reducedMotion, staticOnly]);

  // Drive actual video playback.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoOk || reducedMotion) return;
    if (wantsPlay) {
      requestPlay(video);
      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => {
          setIsPlaying(false);
          releasePlay(video);
        });
      }
    } else {
      video.pause();
      releasePlay(video);
      setIsPlaying(false);
      try { video.currentTime = 0; } catch { /* ignore */ }
    }
    return () => releasePlay(video);
  }, [wantsPlay, videoMounted, videoOk, reducedMotion]);

  // Pause when the video is bumped out by the 2-video cap.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onPause = () => {
      if (!wantsPlay) return;
      // If we wanted to play but got paused externally, reflect state.
      if (video.paused) {
        setIsPlaying(false);
        releasePlay(video);
      }
    };
    video.addEventListener('pause', onPause);
    return () => video.removeEventListener('pause', onPause);
  }, [wantsPlay]);

  const onEnter = () => { if (!reducedMotion && !isTouch) setWantsPlay(true); };
  const onLeave = () => { if (!isTouch) setWantsPlay(false); };

  const showVideo = videoOk && !reducedMotion && !staticOnly;
  const showFullpageFallback = !staticOnly && !videoOk && fullOk;
  const staticThumb = `/thumbs/${slug}.webp${suffix}`;

  return (
    <div
      ref={boxRef}
      className="template-preview-media group/media relative aspect-[5/4] w-full overflow-hidden bg-slate-100"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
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
        className={`absolute inset-0 h-full w-full object-cover object-top transition-[opacity,transform] duration-300 group-hover/media:scale-[1.02] ${isPlaying ? 'opacity-0' : 'opacity-100 scale-100'}`}
      />

      {/* Video preview (lazy-loaded: sources mounted only after first intent). */}
      {showVideo && videoMounted && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          aria-label={`Scrolling preview of ${name} template`}
          onError={() => { setVideoOk(false); setIsPlaying(false); }}
          onPlaying={() => setIsPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${isPlaying ? 'opacity-100' : 'opacity-0'}`}
        >
          <source src={webm} type="video/webm" />
          <source src={mp4} type="video/mp4" />
        </video>
      )}

      {/* CSS fallback when no video: scroll the full-page screenshot on hover. */}
      {showFullpageFallback && (
        <div
          className={`absolute inset-0 overflow-hidden transition-opacity duration-300 ${wantsPlay && !reducedMotion ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          aria-hidden="true"
        >
          <img
            src={fullpage}
            alt=""
            loading="lazy"
            decoding="async"
            onLoad={(e) => {
              const img = e.currentTarget;
              const box = boxRef.current;
              if (img && box) setScrollDistance(Math.max(0, img.naturalHeight * (box.clientWidth / Math.max(1, img.naturalWidth)) - box.clientHeight));
            }}
            onError={() => setFullOk(false)}
            className={`template-fullpage-scroll w-full h-auto object-cover object-top ${wantsPlay && !reducedMotion ? 'is-scrolling' : ''}`}
            style={{ ['--preview-scroll-distance' as string]: `${scrollDistance}px` }}
          />
        </div>
      )}

      {/* Ultimate fallback when nothing loads. */}
      {!posterOk && !thumbOk && (staticOnly || (!fullOk && !videoOk)) && (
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
