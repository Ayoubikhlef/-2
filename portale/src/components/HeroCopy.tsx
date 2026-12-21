import { Words } from './Words';
import styles from './HeroCopy.module.css';

export function HeroCopy() {
  return (
    <div className={styles.root} data-hero>
      <div className={styles.top}>
        <div className={styles.badge} data-intro="badge">
          <span className={styles.square} aria-hidden="true" />
          <span className={`t-small ${styles.badgeText}`}>
            World Banking system awards winner
          </span>
        </div>
        <h1
          className={`t-display ${styles.headline}`}
          data-intro="headline"
          aria-label="Enter New Places Without Starting Over"
        >
          <span className={styles.line} aria-hidden="true">
            <Words text="Enter New Places" className="word" />
          </span>
          <span className={styles.line} aria-hidden="true">
            <Words text="Without Starting Over" className="word" />
          </span>
        </h1>
      </div>

      <div className={styles.buttons} data-intro="buttons">
        <a className={`${styles.button} ${styles.primary}`} href="#">
          <span className={`t-small ${styles.label}`}>See Benefits</span>
        </a>
        <a className={`${styles.button} ${styles.secondary}`} href="#">
          <span className={`t-small-strong ${styles.label}`}>Watch Demo</span>
        </a>
      </div>

      <p className={`t-body ${styles.lead}`} data-intro="lead">
        Portale is a relocation card designed for people starting life abroad. Open
        remotely, spend instantly, exchange currencies fairly, and arrive already
        connected.
      </p>
    </div>
  );
}
