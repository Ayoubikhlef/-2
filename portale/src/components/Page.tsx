import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loadImages, type LoadedPhotos } from '../lib/loadImages';
import { segment } from '../lib/quad';
import { HeroCopy } from './HeroCopy';
import { Nav, type NavTheme } from './Nav';
import { Portal, type PortalState } from './Portal';
import { Preloader } from './Preloader';
import { Ready } from './Ready';
import styles from './Page.module.css';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const DESERT_URL = 'https://assets.uberdesigner.ai/portale/desert.webp';
const BANK_CARD_URL = 'https://assets.uberdesigner.ai/portale/bank-card.webp';

export function Page() {
  const [theme, setTheme] = useState<NavTheme>('light');
  const [photos, setPhotos] = useState<LoadedPhotos | null>(null);
  const stateRef = useRef<PortalState>({ scale: 0, face: 0, flash: 0, p: 0 });
  const counterValueRef = useRef({ value: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Loading: fetch both photos, follow byte progress with the counter, and
  // wait for the Geist weights before t = 0 of the intro.
  useEffect(() => {
    const root = document.documentElement;
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    root.setAttribute('data-locked', '');

    const counterEl =
      mainRef.current?.querySelector<HTMLElement>('[data-counter]') ?? null;
    const counter = counterValueRef.current;
    counter.value = 0;
    const renderCounter = () => {
      if (!counterEl) return;
      const n = Math.min(100, Math.round(counter.value));
      counterEl.textContent = `${String(n).padStart(2, '0')}%`;
    };
    renderCounter();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let follow: ReturnType<typeof gsap.quickTo> | null = null;
    let cancelled = false;
    let loadedUrls: string[] = [];

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.('a[href="#"]')) event.preventDefault();
    };
    document.addEventListener('click', onClick);

    const updateProgress = (fraction: number) => {
      if (cancelled || reduced) return;
      if (!follow) {
        follow = gsap.quickTo(counter, 'value', {
          duration: 0.4,
          ease: 'power1.out',
          onUpdate: renderCounter,
        });
      }
      follow(Math.min(1, Math.max(0, fraction)) * 90);
    };

    const run = async () => {
      const photosPromise = loadImages(
        { desert: DESERT_URL, bank: BANK_CARD_URL },
        updateProgress,
      );
      const fontsPromise = Promise.all([
        document.fonts.load('300 1em "Geist"'),
        document.fonts.load('400 1em "Geist"'),
        document.fonts.load('500 1em "Geist"'),
      ]).catch(() => []);
      const [loaded] = await Promise.all([photosPromise, fontsPromise]);
      if (cancelled) {
        loaded.objectUrls.forEach((url) => URL.revokeObjectURL(url));
        return;
      }
      loadedUrls = loaded.objectUrls;
      if (follow) {
        follow.tween.kill();
        follow = null;
      }
      setPhotos(loaded);
    };

    run().catch((error) => {
      console.error('[Portale] Could not load the intro assets', error);
      if (cancelled) return;
      setPhotos({
        urls: { desert: DESERT_URL, bank: BANK_CARD_URL },
        objectUrls: [],
      });
    });

    return () => {
      cancelled = true;
      if (follow) follow.tween.kill();
      loadedUrls.forEach((url) => URL.revokeObjectURL(url));
      document.removeEventListener('click', onClick);
      root.removeAttribute('data-locked');
      history.scrollRestoration = previousRestoration;
    };
  }, []);

  // Intro timeline, the pinned scroll transition, nav theme and the second
  // screen's reveal (played / reversed by the scroll progress).
  useEffect(() => {
    if (!photos) return;
    const main = mainRef.current;
    if (!main) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = stateRef.current;
    state.scale = reduced ? 1 : 0;
    state.face = reduced ? 1 : 0;
    state.flash = 0;
    state.p = 0;

    const counter = counterValueRef.current;
    const counterEl = main.querySelector<HTMLElement>('[data-counter]');
    const renderCounter = () => {
      if (!counterEl) return;
      const n = Math.min(100, Math.round(counter.value));
      counterEl.textContent = `${String(n).padStart(2, '0')}%`;
    };

    const nav = document.querySelector<HTMLElement>('[data-nav]');
    const media = main.querySelector<HTMLElement>('[data-media]');
    const over = main.querySelector<HTMLElement>('[data-over]');
    const preloaderWordmark = main.querySelector<HTMLElement>(
      '[data-preloader-wordmark]',
    );
    const badge = main.querySelector<HTMLElement>('[data-intro="badge"]');
    const headline = main.querySelector<HTMLElement>('[data-intro="headline"]');
    const heroWords = headline
      ? Array.from(headline.querySelectorAll<HTMLElement>('[data-word]'))
      : [];
    const buttons = main.querySelector<HTMLElement>('[data-intro="buttons"]');
    const lead = main.querySelector<HTMLElement>('[data-intro="lead"]');
    const hero = main.querySelector<HTMLElement>('[data-hero]');
    const ready = main.querySelector<HTMLElement>('section[data-ready]');

    const readyCard =
      ready?.querySelector<HTMLElement>('[data-ready="card"]') ?? null;
    const readyFloat =
      ready?.querySelector<HTMLElement>('[data-ready="float"]') ?? null;
    const readyWordmark =
      ready?.querySelector<HTMLElement>('[data-ready="wordmark"]') ?? null;
    const readyMore =
      ready?.querySelector<HTMLElement>('[data-ready="more"]') ?? null;
    const readyText =
      ready?.querySelector<HTMLElement>('[data-ready="text"]') ?? null;
    const readyCta =
      ready?.querySelector<HTMLElement>('[data-ready="cta"]') ?? null;
    const readyScroll =
      ready?.querySelector<HTMLElement>('[data-ready="scroll"]') ?? null;
    const readyWordsA = ready
      ? Array.from(
          ready.querySelectorAll<HTMLElement>(
            '[data-ready-line="ready"] [data-word]',
          ),
        )
      : [];
    const readyWordsB = ready
      ? Array.from(
          ready.querySelectorAll<HTMLElement>(
            '[data-ready-line="before"] [data-word]',
          ),
        )
      : [];

    const ctx = gsap.context(() => {
      let revealed = false;
      let dark = false;

      const unlock = () => {
        document.documentElement.removeAttribute('data-locked');
        ScrollTrigger.refresh();
      };

      // M1 · Loading and intro
      const intro = gsap.timeline();
      if (reduced) {
        const targets = [media, over, nav, badge, headline, buttons, lead].filter(
          (el): el is HTMLElement => Boolean(el),
        );
        intro.fromTo(
          targets,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: 'power1.out' },
          0,
        );
        intro.call(unlock, [], 0.4);
      } else {
        renderCounter();
        intro.to(
          counter,
          {
            value: 100,
            duration: 0.5,
            ease: 'power1.out',
            onUpdate: renderCounter,
          },
          0,
        );
        if (counterEl) {
          intro.to(
            counterEl,
            { opacity: 0, duration: 0.15, ease: 'power1.in' },
            0.5,
          );
        }
        intro.to(
          state,
          { scale: 1, duration: 0.85, ease: 'power2.out' },
          0.6,
        );
        if (preloaderWordmark) {
          intro.to(
            preloaderWordmark,
            { opacity: 0, duration: 0.4, ease: 'power1.out' },
            0.7,
          );
        }
        intro.to(
          state,
          {
            keyframes: { face: [0, 0.8, 0.15, 1, 0.55, 1] },
            duration: 0.45,
            ease: 'none',
          },
          1.05,
        );
        intro.to(
          state,
          {
            keyframes: { flash: [0, 1, 0] },
            duration: 0.7,
            ease: 'power1.out',
          },
          1.05,
        );
        if (badge) {
          intro.fromTo(
            badge,
            { opacity: 0, filter: 'blur(10px)' },
            {
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.6,
              ease: 'power2.out',
              clearProps: 'filter',
            },
            1.1,
          );
        }
        if (nav) {
          intro.fromTo(
            nav,
            { opacity: 0, filter: 'blur(8px)' },
            {
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.6,
              ease: 'power2.out',
              clearProps: 'filter',
            },
            1.15,
          );
        }
        if (headline) {
          intro.set(headline, { opacity: 1 }, 1.25);
          if (heroWords.length) {
            intro.fromTo(
              heroWords,
              { opacity: 0, filter: 'blur(12px)', yPercent: 25 },
              {
                opacity: 1,
                filter: 'blur(0px)',
                yPercent: 0,
                duration: 0.7,
                ease: 'power2.out',
                stagger: 0.09,
                clearProps: 'filter,transform',
              },
              1.25,
            );
          }
        }
        if (buttons) {
          intro.fromTo(
            buttons,
            { opacity: 0, filter: 'blur(10px)' },
            {
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.6,
              ease: 'power2.out',
              clearProps: 'filter',
            },
            1.55,
          );
        }
        if (lead) {
          intro.fromTo(
            lead,
            { opacity: 0, filter: 'blur(10px)' },
            {
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.6,
              ease: 'power2.out',
              clearProps: 'filter',
            },
            1.85,
          );
        }
        intro.call(unlock, [], 2.3);
      }

      // M4 · The second screen's reveal
      const revealTimeline = gsap.timeline({ paused: true });
      if (reduced) {
        const targets = [
          readyCard,
          readyWordmark,
          readyMore,
          readyText,
          readyCta,
          readyScroll,
          ...readyWordsA,
          ...readyWordsB,
        ].filter((el): el is HTMLElement => Boolean(el));
        if (targets.length) {
          revealTimeline.fromTo(
            targets,
            { opacity: 0 },
            { opacity: 1, duration: 0.4, ease: 'power1.out' },
            0,
          );
        }
      } else {
        if (readyCard) {
          revealTimeline.to(
            readyCard,
            { opacity: 1, duration: 0.5, ease: 'power1.out' },
            0,
          );
        }
        if (readyFloat) {
          revealTimeline.fromTo(
            readyFloat,
            {
              rotationY: -70,
              rotation: 18,
              scale: 0.75,
              filter: 'blur(16px) brightness(1.6)',
            },
            {
              rotationY: 0,
              rotation: 0,
              scale: 1,
              filter: 'blur(0px) brightness(1)',
              duration: 1.4,
              ease: 'power3.out',
              clearProps: 'filter',
            },
            0,
          );
        }
        if (readyWordsA.length) {
          revealTimeline.fromTo(
            readyWordsA,
            { opacity: 0, filter: 'blur(12px)', yPercent: 25 },
            {
              opacity: 1,
              filter: 'blur(0px)',
              yPercent: 0,
              duration: 0.7,
              ease: 'power2.out',
              stagger: 0.09,
              clearProps: 'filter,transform',
            },
            0.15,
          );
        }
        if (readyWordsB.length) {
          revealTimeline.fromTo(
            readyWordsB,
            { opacity: 0, filter: 'blur(12px)', yPercent: 25 },
            {
              opacity: 1,
              filter: 'blur(0px)',
              yPercent: 0,
              duration: 0.7,
              ease: 'power2.out',
              stagger: 0.09,
              clearProps: 'filter,transform',
            },
            0.3,
          );
        }
        if (readyWordmark) {
          revealTimeline.to(
            readyWordmark,
            { opacity: 1, duration: 1, ease: 'power1.out' },
            0.4,
          );
        }
        const blurIn = (target: HTMLElement | null, at: number) => {
          if (!target) return;
          revealTimeline.fromTo(
            target,
            { opacity: 0, filter: 'blur(10px)' },
            {
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.6,
              ease: 'power2.out',
              clearProps: 'filter',
            },
            at,
          );
        };
        blurIn(readyMore, 0.55);
        blurIn(readyText, 0.65);
        blurIn(readyCta, 0.75);
        blurIn(readyScroll, 0.9);
      }

      // M3 · Through the portal
      const applyProgress = (p: number) => {
        state.p = p;
        if (!ready) return;

        if (reduced) {
          if (hero) hero.style.transform = '';
          const opacity = segment(p, 0.3, 0.6);
          ready.style.opacity = String(opacity);
          ready.style.visibility = opacity === 0 ? 'hidden' : 'visible';

          const shouldBeDark = p >= 0.6;
          if (shouldBeDark !== dark) {
            dark = shouldBeDark;
            setTheme(shouldBeDark ? 'dark' : 'light');
          }
          if (p >= 0.6 && !revealed) {
            revealed = true;
            revealTimeline.timeScale(1).play();
          } else if (p < 0.3 && revealed) {
            revealed = false;
            revealTimeline.timeScale(1).reverse();
          }
          return;
        }

        if (hero) {
          const rise = segment(p, 0.2, 0.8);
          hero.style.transform =
            rise === 0
              ? 'translateY(0px)'
              : `translateY(calc(${-120 * rise} * var(--u)))`;
        }

        const opacity = segment(p, 0.79, 0.81);
        ready.style.opacity = String(opacity);
        ready.style.visibility = opacity === 0 ? 'hidden' : 'visible';

        const shouldBeDark = p >= 0.76;
        if (shouldBeDark !== dark) {
          dark = shouldBeDark;
          setTheme(shouldBeDark ? 'dark' : 'light');
        }
        if (p >= 0.8 && !revealed) {
          revealed = true;
          revealTimeline.timeScale(1).play();
        } else if (p < 0.74 && revealed) {
          revealed = false;
          revealTimeline.timeScale(2).reverse();
        }
      };

      const proxy = { p: 0 };
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: main,
          start: 'top top',
          end: () => `+=${window.innerHeight * 1.5}`,
          pin: true,
          scrub: reduced ? true : 0.6,
          invalidateOnRefresh: true,
        },
        onUpdate: () => applyProgress(proxy.p),
      });

      applyProgress(0);
    }, main);

    return () => {
      ctx.revert();
      document.documentElement.removeAttribute('data-locked');
    };
  }, [photos]);

  return (
    <>
      <Nav theme={theme} />
      <div ref={wrapRef} className={styles.wrap}>
        <main ref={mainRef} className={styles.main}>
          <Preloader />
          <Portal
            state={stateRef}
            desertUrl={photos?.urls.desert ?? DESERT_URL}
          />
          <HeroCopy />
          <Ready cardUrl={photos?.urls.bank ?? BANK_CARD_URL} />
        </main>
      </div>
    </>
  );
}
