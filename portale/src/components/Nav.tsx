import styles from './Nav.module.css';

export type NavTheme = 'light' | 'dark';

const NAV_LINKS = ['Product', 'Benefits', 'Countries', 'Pricing', 'Support'];

const ACCOUNT_ICON =
  'https://assets.uberdesigner.ai/portale/icon-account.svg';

export function Nav({ theme }: { theme: NavTheme }) {
  const dark = theme === 'dark';
  return (
    <header className={styles.nav} data-nav data-theme={theme}>
      <a
        className={styles.logo}
        href="#"
        aria-label="Portale home"
      />

      <nav className={styles.pill} aria-label="Primary">
        {NAV_LINKS.map((label) => {
          const active =
            (label === 'Product' && !dark) ||
            (label === 'Benefits' && dark);
          return (
            <a
              key={label}
              className={`t-nav ${styles.link}`}
              href="#"
              aria-current={active ? 'page' : undefined}
            >
              {label}
              <span
                className={styles.bar}
                data-active={active}
                aria-hidden="true"
              />
            </a>
          );
        })}
      </nav>

      <div className={styles.right}>
        <a className={styles.account} href="#">
          <img
            className={styles.accountIcon}
            src={ACCOUNT_ICON}
            alt=""
            width={23}
            height={23}
          />
          <span className={`t-ui ${styles.label}`}>Account</span>
        </a>
        <a className={styles.cta} href="#">
          <span className={`t-ui ${styles.label}`}>Watch Demo</span>
        </a>
      </div>
    </header>
  );
}
