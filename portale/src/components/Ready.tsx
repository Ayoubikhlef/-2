import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Words } from './Words';
import styles from './Ready.module.css';

const WORDMARK =
  'https://assets.uberdesigner.ai/portale/wordmark.svg';
const PLUS_ICON =
  'https://assets.uberdesigner.ai/portale/icon-plus.svg';

export function Ready({ cardUrl }: { cardUrl: string }) {
  const cardImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = cardImgRef.current;
    if (!img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context((self) => {
      gsap.set(img, { transformPerspective: 1200 });
      gsap.fromTo(
        img,
        { yPercent: 0.75, rotation: -0.75 },
        {
          yPercent: -0.75,
          rotation: 0.75,
          duration: 3.2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        },
      );

      const rotateY = gsap.quickTo(img, 'rotationY', {
        duration: 0.8,
        ease: 'power2.out',
      });
      const rotateX = gsap.quickTo(img, 'rotationX', {
        duration: 0.8,
        ease: 'power2.out',
      });

      const onMove = (event: PointerEvent) => {
        rotateY((event.clientX / window.innerWidth - 0.5) * 2 * 8);
        rotateX(-(event.clientY / window.innerHeight - 0.5) * 2 * 6);
      };

      window.addEventListener('pointermove', onMove);
      self.add(() => () => window.removeEventListener('pointermove', onMove));
    }, img);

    return () => ctx.revert();
  }, []);

  return (
    <section className={styles.ready} data-ready>
      <div className={styles.wordmark} data-ready="wordmark">
        <img src={WORDMARK} alt="" />
      </div>

      <div className={styles.cardBox} data-ready="card">
        <div className={styles.float} data-ready="float">
          <img ref={cardImgRef} className={styles.cardImg} src={cardUrl} alt="" />
        </div>
      </div>

      <h2
        className={`t-display ${styles.headlines}`}
        aria-label="Everything Ready Before You Land"
      >
        <span
          className={`${styles.line} ${styles.lineLeft}`}
          data-ready-line="ready"
          aria-hidden="true"
        >
          <Words text="Everything Ready" className={styles.word} />
        </span>
        <span
          className={`${styles.line} ${styles.lineRight}`}
          data-ready-line="before"
          aria-hidden="true"
        >
          <Words text="Before You Land" className={styles.word} />
        </span>
      </h2>

      <a className={styles.more} href="#" data-ready="more">
        <img className={styles.moreIcon} src={PLUS_ICON} alt="" width={23} height={23} />
        <span className={`t-ui ${styles.label}`}>More</span>
      </a>

      <p className={`t-body ${styles.text}`} data-ready="text">
        Open your account remotely, receive your digital card instantly, and arrive
        with payments, currency exchange, and banking already set up.
      </p>

      <a className={styles.cta} href="#" data-ready="cta">
        <span className={`t-small ${styles.label}`}>Open account for free</span>
      </a>

      <p className={`t-body ${styles.scroll}`} data-ready="scroll">
        Scroll down for more ↓
      </p>
    </section>
  );
}
