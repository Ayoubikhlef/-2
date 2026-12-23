import { type FormEvent, useEffect, useState } from 'react';
import { brand } from '../config/brand';
import { api } from '../utils/api';
import { getMaintenanceMessage } from '../utils/maintenanceStorage';
import './MaintenancePage.css';

/*
 * Reference-locked rebuild of the Nicepage "Maintenance block 307627":
 * white canvas, centred flat illustration, Lato 700 headline at 72px/2px
 * tracking, Roboto italic description, Montserrat notify line and a 564px
 * Open Sans form with the yellow (#f1c50e) submit button. Every line is shown
 * in English exactly as the reference, with its Arabic translation beneath.
 * The illustration is an original SVG drawn in the same flat construction
 * style.
 */

const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=Montserrat:wght@400&family=Open+Sans:wght@400;600&family=Roboto:ital,wght@1,400&family=Tajawal:wght@400;500;700&display=swap';

const DEFAULT_SUBTITLE_EN =
  'Our website is under construction, we are working very hard to give you the best experience with this one.';
const DEFAULT_SUBTITLE_AR =
  'موقعنا قيد الإنشاء، ونعمل بجد لنقدّم لك أفضل تجربة معه.';

function useReferenceFonts() {
  useEffect(() => {
    if (document.querySelector('link[data-mt-fonts]')) return;
    const preconnect = document.createElement('link');
    preconnect.rel = 'preconnect';
    preconnect.href = 'https://fonts.gstatic.com';
    preconnect.crossOrigin = 'anonymous';
    preconnect.setAttribute('data-mt-fonts', 'preconnect');
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = FONTS_HREF;
    stylesheet.setAttribute('data-mt-fonts', 'stylesheet');
    document.head.append(preconnect, stylesheet);
  }, []);
}

function MaintenanceIllustration() {
  return (
    <svg
      className="mt-illustration-svg"
      viewBox="60 95 310 315"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Two maintenance workers beside a striped barrier and traffic cones"
    >
      <defs>
        <pattern id="mt-barrier-stripes" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="26" height="26" fill="#f2c40f" />
          <rect width="13" height="26" fill="#161616" />
        </pattern>
      </defs>

      <ellipse cx="210" cy="393" rx="154" ry="10" fill="#000" opacity=".05" />

      {/* left worker ------------------------------------------------------ */}
      <ellipse cx="117" cy="387" rx="50" ry="7" fill="#000" opacity=".07" />
      <rect x="97" y="281" width="18" height="89" rx="5" fill="#2f4358" />
      <rect x="119" y="281" width="18" height="89" rx="5" fill="#2f4358" />
      <rect x="88" y="364" width="34" height="16" rx="7" fill="#6b4226" />
      <rect x="114" y="364" width="35" height="16" rx="7" fill="#5a3720" />

      <path d="M94 196c2-9 9-14 18-14h14c9 0 16 5 18 14l-3 92H97Z" fill="#2f9e9b" />

      {/* hi-vis vest */}
      <path d="M98 199h42l-3 87H101Z" fill="#e87722" />
      <rect x="105" y="201" width="6" height="83" fill="#f2c40f" />
      <rect x="127" y="201" width="6" height="83" fill="#f2c40f" />
      <rect x="101" y="233" width="37" height="7" fill="#f2c40f" />

      {/* arms */}
      <path d="M96 201c-8 4-12 11-11 20l4 43c1 6 5 9 10 9s8-4 8-9l-3-39Z" fill="#f3c7a4" />
      <path d="M139 203c7 3 11 9 12 17l4 44c1 6-3 10-8 11s-10-2-11-8l-5-40Z" fill="#f3c7a4" />
      {/* short teal sleeves over the shoulders */}
      <path d="M96 201c-8 4-12 11-11 20l2 20c1 5 5 8 9 8s7-3 7-8l-2-16c0-8-1-16-5-24Z" fill="#2f9e9b" />
      <path d="M139 203c7 3 11 9 12 17l2 21c0 5-3 8-8 8s-8-3-8-8l-3-17c-1-8 0-15 5-21Z" fill="#2f9e9b" />

      {/* head */}
      <rect x="109" y="170" width="16" height="20" rx="7" fill="#e6b28c" />
      <circle cx="117" cy="156" r="24" fill="#f3c7a4" />
      <circle cx="140" cy="158" r="4.5" fill="#e6b28c" />
      <path d="M91 147c1-18 12-29 26-29s25 11 26 29Z" fill="#f39c12" />
      <rect x="85" y="142" width="64" height="8" rx="4" fill="#e87722" />
      <rect x="114" y="116" width="6" height="12" rx="3" fill="#f7b733" />

      {/* stop sign */}
      <rect x="157" y="212" width="5" height="92" rx="2.5" fill="#b9c0c9" />
      <circle cx="159.5" cy="211" r="13" fill="#d63a2f" stroke="#fff" strokeWidth="3.5" />
      <rect x="151" y="208" width="17" height="6" rx="3" fill="#fff" />

      {/* right worker ----------------------------------------------------- */}
      <ellipse cx="306" cy="387" rx="50" ry="7" fill="#000" opacity=".07" />
      <rect x="288" y="279" width="18" height="91" rx="5" fill="#23456e" />
      <rect x="311" y="279" width="18" height="91" rx="5" fill="#1b3454" />
      <rect x="279" y="366" width="34" height="16" rx="7" fill="#4a2f1d" />
      <rect x="306" y="366" width="35" height="16" rx="7" fill="#3d2718" />

      <path d="M282 197c2-9 9-15 19-15h17c10 0 17 6 19 15l-4 90h-47Z" fill="#23456e" />
      <path d="M301 182h12l5 28-6 21-5-17-6 17-6-21Z" fill="#cfe3f3" />
      <path d="M301 182h6v30l-9 19-6-21Z" fill="#2d5585" />
      <path d="M313 182h6l5 28-6 21-6-17Z" fill="#1b3454" />

      {/* clipboard arm */}
      <path d="M284 199c-7 4-10 11-9 19l4 34c1 6 4 9 9 9s8-4 8-9l-4-33Z" fill="#23456e" />
      <circle cx="283" cy="256" r="7" fill="#f3c7a4" />
      <g transform="rotate(-8 274 236)">
        <rect x="258" y="216" width="33" height="44" rx="3" fill="#c8955c" />
        <rect x="262" y="221" width="25" height="31" rx="1.5" fill="#fff" />
        <rect x="266" y="227" width="17" height="2" fill="#b9c0c9" />
        <rect x="266" y="232" width="17" height="2" fill="#b9c0c9" />
        <rect x="266" y="237" width="12" height="2" fill="#b9c0c9" />
        <rect x="266" y="242" width="15" height="2" fill="#b9c0c9" />
      </g>

      {/* briefcase arm */}
      <path d="M333 201c7 4 10 10 10 18l-3 47c0 6-5 10-10 10s-9-4-9-10l1-45Z" fill="#23456e" />
      <circle cx="335" cy="279" r="7" fill="#f3c7a4" />
      <path d="M323 306h34v26a4 4 0 0 1-4 4h-26a4 4 0 0 1-4-4Z" fill="#7a4a2b" />
      <path d="M331 306v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#5b3520" strokeWidth="4" />
      <rect x="338" y="316" width="6" height="5" rx="1" fill="#f2c40f" />

      {/* head */}
      <rect x="300" y="168" width="16" height="20" rx="7" fill="#e6b28c" />
      <circle cx="308" cy="153" r="23" fill="#f3c7a4" />
      <circle cx="330" cy="155" r="4.5" fill="#e6b28c" />
      <path d="M283 144c1-17 11-27 25-27s24 10 25 27Z" fill="#e9edf2" />
      <rect x="277" y="139" width="62" height="8" rx="4" fill="#d7dde5" />
      <rect x="305" y="114" width="6" height="11" rx="3" fill="#cfd6de" />

      {/* barrier ---------------------------------------------------------- */}
      <rect x="188" y="266" width="14" height="120" rx="3" fill="#c3c9d1" />
      <rect x="191" y="266" width="4" height="120" fill="#e2e6ea" />
      <rect x="272" y="266" width="14" height="120" rx="3" fill="#c3c9d1" />
      <rect x="275" y="266" width="4" height="120" fill="#e2e6ea" />
      <circle cx="195" cy="264" r="8" fill="#9aa3ad" />
      <circle cx="279" cy="264" r="8" fill="#9aa3ad" />

      <g>
        <rect x="176" y="244" width="124" height="27" rx="3" fill="url(#mt-barrier-stripes)" stroke="#161616" strokeWidth="2" />
        <rect x="176" y="285" width="124" height="27" rx="3" fill="url(#mt-barrier-stripes)" stroke="#161616" strokeWidth="2" />
        <circle cx="184" cy="257.5" r="3.5" fill="#3c3c3c" />
        <circle cx="292" cy="257.5" r="3.5" fill="#3c3c3c" />
        <circle cx="184" cy="298.5" r="3.5" fill="#3c3c3c" />
        <circle cx="292" cy="298.5" r="3.5" fill="#3c3c3c" />
      </g>

      {/* cones ------------------------------------------------------------ */}
      <g>
        <path d="M231 330h20l8 52h-36Z" fill="#e87722" />
        <path d="M229 346h24l2 12h-28Z" fill="#fff" />
        <rect x="218" y="380" width="46" height="9" rx="3" fill="#d9651a" />
        <path d="M257 340h17l7 42h-31Z" fill="#e87722" />
        <path d="M255 353h21l1.5 11h-24Z" fill="#fff" />
        <rect x="246" y="380" width="40" height="9" rx="3" fill="#d9651a" />
        <path d="M279 350h15l6 32h-27Z" fill="#e87722" />
        <path d="M277 360h19l1 9h-21Z" fill="#fff" />
        <rect x="269" y="380" width="36" height="9" rx="3" fill="#d9651a" />
      </g>
    </svg>
  );
}

export function MaintenancePage() {
  useReferenceFonts();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const configured = getMaintenanceMessage();
  const subtitleEn = (configured?.en || '').trim() || DEFAULT_SUBTITLE_EN;
  const subtitleAr = (configured?.ar || '').trim() || DEFAULT_SUBTITLE_AR;

  useEffect(() => {
    const previous = document.title;
    document.title = `Under Construction | ${brand.name}`;
    return () => {
      document.title = previous;
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      await api.post('/newsletter', { email: email.trim() });
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="mt-page" dir="ltr" lang="en">
      <header className="mt-header">
        <a className="mt-logo" href="/" aria-label={brand.name}>
          <img src={brand.logoSmall || brand.logo} alt={brand.name} width="48" height="48" decoding="async" />
        </a>
      </header>

      <main className="mt-main">
        <div className="mt-illustration">
          <MaintenanceIllustration />
        </div>

        <h1 className="mt-title">
          <span className="mt-en">Under Construction</span>
          <span className="mt-ar" dir="rtl" lang="ar">قيد الإنشاء</span>
        </h1>

        <p className="mt-subtitle">
          <span className="mt-en">{subtitleEn}</span>
          <span className="mt-ar" dir="rtl" lang="ar">{subtitleAr}</span>
        </p>

        <p className="mt-notify-title">
          <span className="mt-en">Notify Me When It&apos;s Ready</span>
          <span className="mt-ar" dir="rtl" lang="ar">أخبرني عندما يصبح جاهزاً</span>
        </p>

        <form className="mt-form" onSubmit={submit}>
          <label className="mt-label" htmlFor="mt-email">Email</label>
          <input
            id="mt-email"
            className="mt-input"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="EMAIL"
            aria-label="البريد الإلكتروني"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status === 'success' || status === 'error') setStatus('idle');
            }}
            required
          />
          <button className="mt-button" type="submit" disabled={status === 'sending'}>
            <span className="mt-btn-en">{status === 'sending' ? 'SENDING...' : 'NOTIFY ME'}</span>
            <span className="mt-btn-ar" dir="rtl" lang="ar">
              {status === 'sending' ? 'جارٍ الإرسال...' : 'أخبرني'}
            </span>
          </button>
        </form>

        {status === 'success' && (
          <p className="mt-form-message mt-form-message--ok" role="status">
            <span>Thank you! Your message has been sent.</span>
            <span className="mt-ar" dir="rtl" lang="ar">شكراً لك! تم إرسال رسالتك.</span>
          </p>
        )}
        {status === 'error' && (
          <p className="mt-form-message mt-form-message--error" role="alert">
            <span>Unable to send your message. Please fix errors then try again.</span>
            <span className="mt-ar" dir="rtl" lang="ar">تعذّر إرسال رسالتك. يرجى تصحيح البيانات والمحاولة مرة أخرى.</span>
          </p>
        )}

        <p className="mt-signature">
          <span>{brand.name} · {brand.contact.addressFull.en}</span>
          <span className="mt-ar" dir="rtl" lang="ar">{brand.contact.addressFull.ar}</span>
        </p>
      </main>

      <footer className="mt-footer">
        <p>{brand.name} · {brand.contact.addressFull.en}</p>
        <p className="mt-ar" dir="rtl" lang="ar">{brand.contact.addressFull.ar}</p>
        <p className="mt-footer-bottom">
          <a href={`tel:${brand.contact.phoneInternational}`} dir="ltr">{brand.contact.phoneDisplay}</a>
          {' · '}
          <a href={`mailto:${brand.contact.email}`} dir="ltr">{brand.contact.email}</a>
          {' · '}© {new Date().getFullYear()} {brand.name}
        </p>
      </footer>
    </div>
  );
}
