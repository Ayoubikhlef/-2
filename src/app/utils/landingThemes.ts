import type { AiStudioLanguage } from './api';

/**
 * Art directions for the landing-page generator.
 *
 * The goal is a page that looks art-directed rather than template-generated:
 * one restrained palette per theme, editorial typography, hairline rules and
 * the seller's photo in a real product plate. Every theme is a complete token
 * set applied with `data-theme`, so the same semantic HTML can change voice
 * without changing structure.
 */
export type LandingThemeId = 'aos' | 'noir' | 'editorial' | 'sable' | 'azure';
export type LandingThemeChoice = LandingThemeId | 'auto';

type ThemeText = { ar: string; fr: string; en: string };

export const LANDING_THEMES: Array<{
  id: LandingThemeChoice;
  name: ThemeText;
  hint: ThemeText;
  tone: string;
}> = [
  {
    id: 'aos',
    name: { ar: 'أتيليه المتجر', fr: 'Atelier', en: 'Atelier' },
    hint: { ar: 'عاجي وأخضر داكن وذهبي — دافئ وفخم', fr: 'Ivoire, vert profond et or — chaleureux', en: 'Ivory, deep green and gold — warm and premium' },
    tone: '#123c33',
  },
  {
    id: 'noir',
    name: { ar: 'نوار', fr: 'Noir', en: 'Noir' },
    hint: { ar: 'أسود وشامبانيا — إضاءة معرض', fr: 'Noir et champagne — éclairage galerie', en: 'Black and champagne — gallery light' },
    tone: '#c8a96b',
  },
  {
    id: 'editorial',
    name: { ar: 'تحريري', fr: 'Éditorial', en: 'Editorial' },
    hint: { ar: 'ورق وحبر وطيني — مجلة أنيقة', fr: 'Papier, encre et terre cuite — magazine', en: 'Paper, ink and terracotta — magazine' },
    tone: '#a33a22',
  },
  {
    id: 'sable',
    name: { ar: 'رمل', fr: 'Sable', en: 'Sand' },
    hint: { ar: 'رملي وزيتوني — طبيعي وهادئ', fr: 'Sable et olive — naturel et calme', en: 'Sand and olive — natural and calm' },
    tone: '#5c6b4f',
  },
  {
    id: 'azure',
    name: { ar: 'أزور', fr: 'Azur', en: 'Azure' },
    hint: { ar: 'أبيض بارد وكحلي — تقني ونظيف', fr: 'Blanc froid et marine — technique et net', en: 'Cool white and navy — technical and clean' },
    tone: '#1d3a5f',
  },
  {
    id: 'auto',
    name: { ar: 'مفاجأة', fr: 'Surprise', en: 'Surprise me' },
    hint: { ar: 'نختار الاتجاه الأنسب للمنتج', fr: 'Nous choisissons le meilleur parti', en: 'We pick the best direction for the product' },
    tone: '#8a7a5c',
  },
];

const THEME_IDS: LandingThemeId[] = ['aos', 'noir', 'editorial', 'sable', 'azure'];

/** Old saved pages keep working when their theme disappeared. */
const LEGACY_THEMES: Record<string, LandingThemeId> = {
  aurora: 'sable',
  neon: 'azure',
};

export function resolveLandingTheme(choice: string | undefined, seed: string): LandingThemeId {
  if (choice && (THEME_IDS as string[]).includes(choice)) return choice as LandingThemeId;
  if (choice && LEGACY_THEMES[choice]) return LEGACY_THEMES[choice];
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return THEME_IDS[(hash >>> 0) % THEME_IDS.length];
}

export function isLandingTheme(value: unknown): value is LandingThemeChoice {
  return typeof value === 'string' && LANDING_THEMES.some((theme) => theme.id === value);
}

export const LANDING_THEME_COLOR: Record<LandingThemeId, string> = {
  aos: '#f6f2e8',
  noir: '#0c0c0b',
  editorial: '#f3f0e8',
  sable: '#efe7d8',
  azure: '#f3f6f8',
};

/**
 * Theme tokens. `:root` is the Atelier direction, so a page with no theme
 * attribute still renders a finished design. Layout CSS lives in
 * landingPageTemplate.ts and only consumes these variables.
 */
export const LANDING_THEME_CSS = `
:root{
  --font-body:"IBM Plex Sans Arabic","Segoe UI",Tahoma,Arial,sans-serif;
  --font-display:"Bricolage Grotesque","IBM Plex Sans Arabic","Segoe UI",sans-serif;
  --paper:#f6f2e8;--panel:#efe8db;--card:#fbf8f1;--ink:#15201b;--muted:#5f6a62;--line:#d8d0bf;
  --brand:#123c33;--brand-2:#1d5a4c;--brand-ink:#f8f4ea;--accent:#b98a3e;--image-bg:#ece5d5;
  --dark:#0e2a23;--dark-2:#123c33;--dark-text:#f6f1e4;--dark-muted:rgba(246,241,228,.72);--dark-line:rgba(246,241,228,.18);
  --radius:4px;--selection:#dfc99d;--shadow:0 24px 60px rgba(18,32,26,.12);
}
[data-theme="noir"]{
  color-scheme:dark;
  --paper:#0c0c0b;--panel:#141310;--card:#11110e;--ink:#f2ede2;--muted:#aaa397;--line:#2b2a24;
  --brand:#c8a96b;--brand-2:#e2c88e;--brand-ink:#17130c;--accent:#c8a96b;--image-bg:#1a1915;
  --dark:#070706;--dark-2:#11110e;--dark-text:#f2ede2;--dark-muted:rgba(242,237,226,.7);--dark-line:rgba(200,169,107,.24);
  --radius:2px;--selection:#3a3324;--shadow:0 30px 80px rgba(0,0,0,.5);
  --font-display:"Noto Naskh Arabic","Playfair Display",Georgia,serif;
}
[data-theme="editorial"]{
  --paper:#f3f0e8;--panel:#eae5da;--card:#faf7f0;--ink:#151412;--muted:#676157;--line:#d8d1c3;
  --brand:#a33a22;--brand-2:#7e2c19;--brand-ink:#f8f3e9;--accent:#a33a22;--image-bg:#e9e2d4;
  --dark:#161513;--dark-2:#24211d;--dark-text:#f4efe5;--dark-muted:rgba(244,239,229,.7);--dark-line:rgba(244,239,229,.2);
  --radius:0px;--selection:#e3cdb8;--shadow:0 18px 50px rgba(21,20,18,.1);
  --font-display:"Noto Naskh Arabic","Playfair Display",Georgia,serif;
}
[data-theme="sable"]{
  --paper:#efe7d8;--panel:#e6dcc9;--card:#f7f0e4;--ink:#262019;--muted:#6f6456;--line:#d5c8b2;
  --brand:#4f5d3f;--brand-2:#3c4830;--brand-ink:#f8f2e6;--accent:#a5603c;--image-bg:#e3d8c4;
  --dark:#2a211a;--dark-2:#3a2d23;--dark-text:#f6ede0;--dark-muted:rgba(246,237,224,.72);--dark-line:rgba(246,237,224,.2);
  --radius:3px;--selection:#dcc7a8;--shadow:0 24px 60px rgba(42,33,26,.14);
}
[data-theme="azure"]{
  --paper:#f3f6f8;--panel:#e9eff3;--card:#fbfdfe;--ink:#0e2238;--muted:#5e7385;--line:#d3dfe6;
  --brand:#1d3a5f;--brand-2:#2c527d;--brand-ink:#f4f9fd;--accent:#6f8fa8;--image-bg:#e6eef2;
  --dark:#0b1b2b;--dark-2:#11273c;--dark-text:#eef5fa;--dark-muted:rgba(238,245,250,.72);--dark-line:rgba(238,245,250,.18);
  --radius:2px;--selection:#cfdde7;--shadow:0 18px 50px rgba(14,34,56,.1);
}

/* Small structural distinctions that make each direction feel authored. */
[data-theme="noir"] .site-header{border-bottom-color:rgba(200,169,107,.18)}
[data-theme="noir"] .hero-media{box-shadow:0 0 0 1px rgba(200,169,107,.1) inset,var(--shadow)}
[data-theme="noir"] .hero h1,[data-theme="editorial"] .hero h1{font-weight:600;letter-spacing:-.015em}
[data-theme="editorial"] .hero-copy{border-inline-start:3px solid var(--accent);padding-inline-start:clamp(18px,3vw,32px)}
[data-theme="editorial"] .btn{border-radius:0}
[data-theme="sable"] .hero-media{background-image:linear-gradient(0deg,rgba(89,72,52,.05),rgba(89,72,52,.05))}
[data-theme="azure"] .hero h1{letter-spacing:-.05em}
[data-theme="azure"] .section-label{color:var(--brand)}
`;
