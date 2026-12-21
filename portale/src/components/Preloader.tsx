import styles from './Preloader.module.css';

const WORDMARK =
  'https://assets.uberdesigner.ai/portale/wordmark.svg';

export function Preloader() {
  return (
    <div className={styles.preloader} data-preloader>
      <div className={styles.wordmark} data-preloader-wordmark>
        <img src={WORDMARK} alt="" />
      </div>
      <div className={`t-counter ${styles.counter}`} data-counter>
        00%
      </div>
    </div>
  );
}
