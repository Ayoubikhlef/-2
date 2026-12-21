import { useEffect, useRef, type RefObject } from 'react';
import { lerpQuad, quadToMatrix3d, rectQuad, scaleQuad, segment, type Quad } from '../lib/quad';
import styles from './Portal.module.css';

const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

export type PortalState = {
  scale: number;
  face: number;
  flash: number;
  p: number;
};

const DESERT = 'https://assets.uberdesigner.ai/portale/desert.webp';
const CARD_LOGO =
  'https://assets.uberdesigner.ai/portale/card-logo.svg';
const CARD_CHIP =
  'https://assets.uberdesigner.ai/portale/card-chip.svg';

const CARD_CORNERS: [number, number][] = [
  [1738, 944],
  [2359, 994],
  [2359, 1984],
  [1738, 2052],
];
const IMAGE_W = 4096;
const IMAGE_H = 2640;
const CARD_W = 652;
const CARD_H = 1024;

type PortalProps = {
  state: RefObject<PortalState>;
  desertUrl?: string;
};

export function Portal({ state, desertUrl }: PortalProps) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const overRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const lightPlaneRef = useRef<HTMLDivElement>(null);
  const portalPlaneRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = mediaRef.current;
    const over = overRef.current;
    const photo = photoRef.current;
    const lightPlane = lightPlaneRef.current;
    const portalPlane = portalPlaneRef.current;
    const fill = fillRef.current;
    const rim = rimRef.current;
    if (
      !media ||
      !over ||
      !photo ||
      !lightPlane ||
      !portalPlane ||
      !fill ||
      !rim
    ) {
      return;
    }

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const seg = segment;
    let raf = 0;
    let layoutDirty = true;

    let mw = 0;
    let mh = 0;
    let bx = 0;
    let by = 0;
    let bw = 0;
    let bh = 0;

    let lastLayout = '';
    let lastP = NaN;
    let lastScale = NaN;
    let lastFace = NaN;
    let lastFlash = NaN;

    const markDirty = () => {
      layoutDirty = true;
    };

    const ro = new ResizeObserver(markDirty);
    ro.observe(media);
    ro.observe(photo);
    window.addEventListener('resize', markDirty);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const s = state.current;
      if (!s) return;

      const reduced = reducedQuery.matches;
      const p = reduced ? 0 : s.p;
      const scale = reduced ? 1 : s.scale;
      const face = reduced ? 1 : s.face;
      const flash = reduced ? 0 : s.flash;

      if (layoutDirty) {
        layoutDirty = false;
        mw = media.offsetWidth;
        mh = media.offsetHeight;
        bx = photo.offsetLeft;
        by = photo.offsetTop;
        bw = photo.offsetWidth;
        bh = photo.offsetHeight;
      }

      const layout = `${mw},${mh},${bx},${by},${bw},${bh}`;
      const layoutChanged = layout !== lastLayout;
      const pChanged = p !== lastP;
      const scaleChanged = scale !== lastScale || layoutChanged;
      const faceChanged = face !== lastFace;
      const flashChanged = flash !== lastFlash;

      if (!layoutChanged && !pChanged && !scaleChanged && !faceChanged && !flashChanged) {
        return;
      }

      if (scaleChanged) {
        media.style.transform = `scale(${scale})`;
        over.style.transform = `scale(${scale})`;
      }

      if (layoutChanged || pChanged) {
        if (mw === 0 || mh === 0) {
          lastLayout = layout;
          lastP = p;
          lastScale = scale;
          lastFace = face;
          lastFlash = flash;
          return;
        }

        const base = CARD_CORNERS.map(([x, y]) => ({
          x: bx + (x / IMAGE_W) * bw,
          y: by + (y / IMAGE_H) * bh,
        })) as Quad;
        const c = {
          x: base.reduce((sum, point) => sum + point.x, 0) / 4,
          y: base.reduce((sum, point) => sum + point.y, 0) / 4,
        };

        const d = 1 + 0.18 * inOut(seg(p, 0, 0.7));
        photo.style.transformOrigin = `${c.x - bx}px ${c.y - by}px`;
        photo.style.transform = `scale(${d})`;

        const inPhoto = scaleQuad(base, c, d);
        const h =
          ((inPhoto[3].y - inPhoto[0].y + (inPhoto[2].y - inPhoto[1].y)) / 2) *
          1.06;
        const turned = lerpQuad(
          inPhoto,
          rectQuad(c.x, c.y, (h * CARD_W) / CARD_H, h),
          inOut(seg(p, 0, 0.45)),
        );
        const coverH = Math.max(mh, (mw * CARD_H) / CARD_W) * 1.2;
        const cover = rectQuad(
          mw / 2,
          mh / 2,
          (coverH * CARD_W) / CARD_H,
          coverH,
        );
        const quad = lerpQuad(turned, cover, seg(p, 0.5, 0.82) ** 3);
        const matrix = quadToMatrix3d(CARD_W, CARD_H, quad);
        lightPlane.style.transform = matrix;
        portalPlane.style.transform = matrix;
      }

      if (faceChanged || pChanged || layoutChanged) {
        lightPlane.style.opacity = String(
          face * (1 - seg(p, 0.15, 0.4)),
        );
      }
      if (flashChanged || pChanged || layoutChanged) {
        rim.style.opacity = String(
          Math.max(flash, seg(p, 0.1, 0.4)),
        );
        fill.style.opacity = String(seg(p, 0.35, 0.62));
      }

      lastLayout = layout;
      lastP = p;
      lastScale = scale;
      lastFace = face;
      lastFlash = flash;
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', markDirty);
    };
  }, [state]);

  return (
    <>
      <div className={styles.media} data-media ref={mediaRef}>
        <div className={styles.photo} data-photo ref={photoRef}>
          <img
            src={desertUrl ?? DESERT}
            alt="Portale card standing in a desert at sunset"
            draggable={false}
          />
        </div>

        <div className={styles.lightPlane} data-light-plane ref={lightPlaneRef}>
          <div className={styles.face}>
            <img
              className={styles.cardLogo}
              src={CARD_LOGO}
              alt=""
              draggable={false}
            />
            <img
              className={styles.chip}
              src={CARD_CHIP}
              alt=""
              draggable={false}
            />
            <div className={`t-card ${styles.name}`}>SEAN GALT</div>
            <div className={`t-card ${styles.number}`}>9276 9400 2812 0000</div>
          </div>
        </div>
      </div>

      <div className={styles.over} data-over ref={overRef}>
        <div className={styles.portalPlane} data-portal-plane ref={portalPlaneRef}>
          <div className={styles.fill} data-fill ref={fillRef} />
          <div className={styles.rim} data-rim ref={rimRef} />
        </div>
      </div>
    </>
  );
}
