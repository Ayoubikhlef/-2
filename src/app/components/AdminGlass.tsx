import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import {
  Download,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { brand } from '../config/brand';
import './admin-glass.css';

export type AdminNavGroup = 'overview' | 'store' | 'content' | 'system';

export interface AdminNavItem {
  id: string;
  group: AdminNavGroup;
  label: string;
  title: string;
  subtitle: string;
  icon: ComponentType<{ size?: number | string; className?: string; strokeWidth?: number | string }>;
  count?: number;
}

type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

export interface AdminGlassShellProps {
  activeTab: string;
  onTabChange: (id: string) => void;
  items: AdminNavItem[];
  userName: string;
  userRole: string;
  avatar?: string;
  onLogout: () => void;
  syncStatus: SyncStatus;
  lastSyncTime: number;
  onExport: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onClear: () => void;
  children: ReactNode;
}

const NAV_ITEM_HEIGHT = 32;

const GROUP_ORDER: AdminNavGroup[] = ['overview', 'store', 'content', 'system'];

const GROUP_LABELS: Record<AdminNavGroup, { ar: string; fr: string; en: string }> = {
  overview: { ar: 'نظرة عامة', fr: "Vue d'ensemble", en: 'Overview' },
  store: { ar: 'المتجر', fr: 'Boutique', en: 'Store' },
  content: { ar: 'المحتوى والتواصل', fr: 'Contenu & communication', en: 'Content & outreach' },
  system: { ar: 'النظام', fr: 'Système', en: 'System' },
};

/**
 * Where the three aurora lights sit for each section, as fractions of the viewport
 * (the reference dashboard moves them a little on every page change).
 */
const LIGHTS: Record<AdminNavGroup, [number, number][]> = {
  overview: [
    [0.22, 0.1],
    [0.86, 0.22],
    [0.62, 0.92],
  ],
  store: [
    [0.8, 0.12],
    [0.3, 0.78],
    [0.95, 0.82],
  ],
  content: [
    [0.5, 0.06],
    [0.12, 0.42],
    [0.82, 0.74],
  ],
  system: [
    [0.68, 0.24],
    [0.18, 0.88],
    [0.94, 0.52],
  ],
};

function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

const defaultFormat = (value: number) => Math.round(value).toLocaleString('en-US');

/** A figure that counts up from zero (or from its previous value) with GSAP. */
export function CountUp({
  value,
  format = defaultFormat,
  className,
}: {
  value: number;
  format?: (value: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  const formatRef = useRef(format);
  formatRef.current = format;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fmt = formatRef.current;
    const from = previous.current;
    if (prefersReducedMotion() || from === value) {
      el.textContent = fmt(value);
      previous.current = value;
      return;
    }
    const state = { value: from };
    el.textContent = fmt(from);
    const tween = gsap.to(state, {
      value,
      duration: 0.72,
      ease: 'power3.out',
      onUpdate: () => {
        el.textContent = fmt(state.value);
      },
      onComplete: () => {
        el.textContent = fmt(value);
        previous.current = value;
      },
    });
    return () => {
      tween.kill();
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}

export function GlassStat({
  icon: Icon,
  accent,
  value,
  format,
  label,
}: {
  icon: ComponentType<{ size?: number | string }>;
  accent: string;
  value: number;
  format?: (value: number) => string;
  label: string;
}) {
  return (
    <div className="ag-stat" style={{ '--c': accent } as CSSProperties}>
      <span className="ag-ico" aria-hidden="true">
        <Icon size={17} />
      </span>
      <div className="ag-stat-body">
        <CountUp value={value} format={format} className="ag-stat-num" />
        <p className="ag-stat-label">{label}</p>
      </div>
    </div>
  );
}

export function AdminGlassShell({
  activeTab,
  onTabChange,
  items,
  userName,
  userRole,
  avatar,
  onLogout,
  syncStatus,
  lastSyncTime,
  onExport,
  onRefresh,
  isRefreshing,
  onClear,
  children,
}: AdminGlassShellProps) {
  const { t, language } = useLanguage();
  const [query, setQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const shellRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const navScrollRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const blobRef = useRef<HTMLSpanElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const lightsRef = useRef<(HTMLDivElement | null)[]>([]);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const prevTabRef = useRef(activeTab);
  const prevBlobTabRef = useRef(activeTab);
  const lightsInitRef = useRef(false);

  const activeItem = useMemo(
    () => items.find((item) => item.id === activeTab) ?? items[0],
    [items, activeTab],
  );

  const normalizedQuery = query.trim().toLowerCase();
  const matchesQuery = useCallback(
    (item: AdminNavItem) =>
      !normalizedQuery ||
      item.label.toLowerCase().includes(normalizedQuery) ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.id.toLowerCase().includes(normalizedQuery),
    [normalizedQuery],
  );

  const syncLabel =
    lastSyncTime > 0
      ? `${t({ ar: 'آخر مزامنة', fr: 'Dernière synchro', en: 'Last sync' })}: ${new Date(lastSyncTime).toLocaleTimeString()}`
      : t({ ar: 'جاهز للمزامنة', fr: 'Prêt à synchroniser', en: 'Ready to sync' });

  const actions = {
    export: t({ ar: 'تصدير CSV', fr: 'Exporter CSV', en: 'Export CSV' }),
    refresh: t({ ar: 'تحديث', fr: 'Actualiser', en: 'Refresh' }),
    refreshing: t({ ar: 'جاري التحديث…', fr: 'Actualisation…', en: 'Refreshing…' }),
    clear: t({ ar: 'مسح الكل', fr: 'Tout effacer', en: 'Clear all' }),
    logout: t({ ar: 'تسجيل الخروج', fr: 'Déconnexion', en: 'Logout' }),
    menu: t({ ar: 'فتح القائمة', fr: 'Ouvrir le menu', en: 'Open menu' }),
    close: t({ ar: 'إغلاق القائمة', fr: 'Fermer le menu', en: 'Close menu' }),
    search: t({ ar: 'بحث في الأقسام…', fr: 'Rechercher un espace…', en: 'Search sections…' }),
    clearSearch: t({ ar: 'مسح البحث', fr: 'Effacer la recherche', en: 'Clear search' }),
    nav: t({ ar: 'أقسام لوحة التحكم', fr: "Sections de l'administration", en: 'Admin sections' }),
    sidebar: t({ ar: 'لوحة التحكم', fr: 'Administration', en: 'Admin navigation' }),
    noResults: t({ ar: 'لا توجد نتائج', fr: 'Aucun résultat', en: 'No results' }),
    online: t({ ar: 'متصل', fr: 'En ligne', en: 'Online' }),
  };

  const initials = useMemo(() => {
    const parts = userName.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'A';
    return parts
      .slice(0, 2)
      .map((part) => part[0])
      .join('');
  }, [userName]);

  /* ---------- drawer / search shortcuts ---------- */

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }
      if (event.key === 'Escape') {
        setSidebarOpen(false);
        if (document.activeElement === searchRef.current) {
          setQuery('');
          searchRef.current?.blur();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [sidebarOpen]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => {
      if (mq.matches) setSidebarOpen(false);
    };
    mq.addEventListener?.('change', closeOnDesktop);
    return () => mq.removeEventListener?.('change', closeOnDesktop);
  }, []);

  /* ---------- aurora lights ---------- */

  const placeLights = useCallback((tabId: string, instant = false) => {
    const list = itemsRef.current;
    const item = list.find((entry) => entry.id === tabId);
    const group = item?.group ?? 'overview';
    const index = Math.max(0, list.findIndex((entry) => entry.id === tabId));
    const width = window.innerWidth;
    const height = window.innerHeight;
    const reduce = prefersReducedMotion();
    LIGHTS[group].forEach(([fx, fy], i) => {
      const el = lightsRef.current[i];
      if (!el) return;
      const cx = Math.min(0.96, Math.max(0.04, fx + ((index % 3) - 1) * 0.045));
      const cy = Math.min(0.96, Math.max(0.04, fy + ((index >> 1) % 2 ? 0.05 : -0.05)));
      const x = cx * width - 450;
      const y = cy * height - 450;
      if (instant || reduce) {
        gsap.set(el, { x, y });
      } else {
        gsap.to(el, { x, y, duration: 1.1, ease: 'power2.inOut', overwrite: 'auto' });
      }
    });
  }, []);

  useLayoutEffect(() => {
    placeLights(activeTab, !lightsInitRef.current);
    lightsInitRef.current = true;
  }, [placeLights, activeTab]);

  useEffect(() => {
    const onResize = () => placeLights(activeTab, true);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeTab, placeLights]);

  /* ---------- opening sheet + page-change choreography ---------- */

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (sideRef.current) {
      tl.fromTo(
        sideRef.current,
        { x: dir * 26, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 0.55, clearProps: 'transform,opacity,visibility' },
        0,
      );
    }
    if (topRef.current) {
      tl.fromTo(
        topRef.current,
        { y: -12, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.5, clearProps: 'transform,opacity,visibility' },
        0.06,
      );
    }
    if (titleRef.current) {
      tl.fromTo(
        titleRef.current,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.5, clearProps: 'transform,opacity,visibility' },
        0.1,
      );
    }
    const stats = stageRef.current?.querySelectorAll('.ag-stat');
    if (stats?.length) {
      tl.fromTo(
        stats,
        { y: 12, autoAlpha: 0, scale: 0.98 },
        { y: 0, autoAlpha: 1, scale: 1, duration: 0.45, stagger: 0.05, clearProps: 'transform,opacity,visibility' },
        0.12,
      );
    }
    const pane = stageRef.current?.querySelector('.ag-pane');
    if (pane) {
      tl.fromTo(
        pane,
        { y: 16, autoAlpha: 0, scale: 0.985 },
        { y: 0, autoAlpha: 1, scale: 1, duration: 0.55, clearProps: 'transform,opacity,visibility' },
        0.18,
      );
    }
    return () => {
      tl.kill();
    };
  }, []);

  useLayoutEffect(() => {
    if (prevTabRef.current === activeTab) return;
    prevTabRef.current = activeTab;
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (titleRef.current) {
      tl.fromTo(
        titleRef.current,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.45, clearProps: 'transform,opacity,visibility' },
        0,
      );
    }
    const stats = stageRef.current?.querySelectorAll('.ag-stat');
    if (stats?.length) {
      tl.fromTo(
        stats,
        { y: 10, autoAlpha: 0.4 },
        { y: 0, autoAlpha: 1, duration: 0.42, stagger: 0.035, clearProps: 'transform,opacity,visibility' },
        0,
      );
    }
    const pane = stageRef.current?.querySelector('.ag-pane');
    if (pane) {
      tl.fromTo(
        pane,
        { y: 16, autoAlpha: 0, scale: 0.99 },
        { y: 0, autoAlpha: 1, scale: 1, duration: 0.5, clearProps: 'transform,opacity,visibility' },
        0.03,
      );
    }
    return () => {
      tl.kill();
    };
  }, [activeTab]);

  /* ---------- liquid glass pill that follows the active nav item ---------- */

  const moveBlob = useCallback(
    (tabId: string, instant: boolean) => {
      const blob = blobRef.current;
      if (!blob) return;
      const el = navRef.current?.querySelector<HTMLElement>(`[data-nav="${tabId}"]`);
      if (!el) {
        gsap.to(blob, { autoAlpha: 0, duration: 0.15, overwrite: 'auto' });
        return;
      }
      const targetTop = el.offsetTop;
      const reduce = prefersReducedMotion();
      if (instant || reduce) {
        gsap.set(blob, { top: targetTop, height: NAV_ITEM_HEIGHT, autoAlpha: 1 });
        return;
      }
      const fromTop = Number(gsap.getProperty(blob, 'top')) || 0;
      gsap
        .timeline()
        .set(blob, { autoAlpha: 1 })
        .to(blob, {
          top: Math.min(fromTop, targetTop),
          height: Math.abs(targetTop - fromTop) + NAV_ITEM_HEIGHT,
          duration: 0.17,
          ease: 'power2.in',
        })
        .to(blob, {
          top: targetTop,
          height: NAV_ITEM_HEIGHT,
          duration: 0.5,
          ease: 'elastic.out(1, 0.72)',
        });
    },
    [],
  );

  useLayoutEffect(() => {
    const scroller = navScrollRef.current;
    const el = navRef.current?.querySelector<HTMLElement>(`[data-nav="${activeTab}"]`);
    if (scroller && el) {
      const scrollRect = scroller.getBoundingClientRect();
      const itemRect = el.getBoundingClientRect();
      if (itemRect.top < scrollRect.top + 6) {
        scroller.scrollTop += itemRect.top - scrollRect.top - 38;
      } else if (itemRect.bottom > scrollRect.bottom - 6) {
        scroller.scrollTop += itemRect.bottom - scrollRect.bottom + 6;
      }
    }
    const shouldAnimate = prevBlobTabRef.current !== activeTab;
    prevBlobTabRef.current = activeTab;
    moveBlob(activeTab, !shouldAnimate);
  }, [activeTab, normalizedQuery, language, moveBlob]);

  const handleNav = (id: string) => {
    setSidebarOpen(false);
    if (id !== activeTab) onTabChange(id);
  };

  const hasResults = items.some(matchesQuery);

  return (
    <>
      {(['l1', 'l2', 'l3'] as const).map((tone, i) => (
        <div
          key={tone}
          ref={(el) => {
            lightsRef.current[i] = el;
          }}
          className="ag-light"
          data-light={tone}
          aria-hidden="true"
        />
      ))}
      <div className="ag-grain" aria-hidden="true" />

      <div ref={shellRef} className="ag-shell">
        {sidebarOpen && (
          <button
            type="button"
            className="ag-scrim"
            aria-label={actions.close}
            tabIndex={-1}
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <aside
          ref={sideRef}
          className={`ag-side${sidebarOpen ? ' is-open' : ''}`}
          aria-label={actions.sidebar}
        >
          <div className="ag-brand">
            <span className="ag-brand-id">
              <img className="ag-brand-mark" src="/icon-128.webp" alt="" width={24} height={24} />
              <span className="ag-brand-name">{brand.name}</span>
            </span>
            <span className="ag-brand-tag">Admin</span>
          </div>

          <div className="ag-search">
            <Search size={15} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={actions.search}
              aria-label={actions.search}
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button
                type="button"
                className="ag-search-clear"
                onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
                aria-label={actions.clearSearch}
                title={actions.clearSearch}
              >
                <X size={13} />
              </button>
            ) : (
              <kbd>⌘K</kbd>
            )}
          </div>

          <div ref={navScrollRef} className="ag-nav-scroll">
            <nav ref={navRef} className="ag-nav-root" aria-label={actions.nav}>
              <span ref={blobRef} className="ag-blob" aria-hidden="true" />
              {GROUP_ORDER.map((groupId) => {
                const groupItems = items.filter((item) => item.group === groupId && matchesQuery(item));
                if (!groupItems.length) return null;
                return (
                  <div key={groupId} className="ag-nav-group">
                    <div className="ag-group-label">{t(GROUP_LABELS[groupId])}</div>
                    <div className="ag-nav-items">
                      {groupItems.map((item) => {
                        const Icon = item.icon;
                        const active = item.id === activeTab;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-nav={item.id}
                            className="ag-nav-item"
                            aria-current={active ? 'page' : undefined}
                            onClick={() => handleNav(item.id)}
                            title={item.label}
                          >
                            <Icon size={17} />
                            <span className="ag-nav-label">{item.label}</span>
                            {item.count != null && item.count > 0 && (
                              <span className="ag-nav-count">{item.count > 99 ? '99+' : item.count}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {!hasResults && <div className="ag-nav-empty">{actions.noResults}</div>}
            </nav>
          </div>

          <div className="ag-me">
            {avatar ? (
              <img className="ag-me-avatar" src={avatar} alt="" />
            ) : (
              <span className="ag-me-avatar" aria-hidden="true">
                {initials}
              </span>
            )}
            <div className="ag-me-info">
              <b>{userName}</b>
              <span>{userRole}</span>
            </div>
            <span className="ag-me-online" title={actions.online} />
            <button
              type="button"
              className="ag-me-logout"
              onClick={onLogout}
              aria-label={actions.logout}
              title={actions.logout}
            >
              <LogOut size={15} />
            </button>
          </div>
        </aside>

        <div className="ag-main">
          <header ref={topRef} className="ag-top">
            <div className="ag-title-wrap">
              <button
                type="button"
                className="ag-icon-btn ag-menu-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label={actions.menu}
                aria-expanded={sidebarOpen}
              >
                <Menu size={18} />
              </button>
              <div className="ag-title-clip">
                <div ref={titleRef} className="ag-titles-inner">
                  <h1 className="ag-h1">{activeItem?.title ?? ''}</h1>
                  <p className="ag-sub">{activeItem?.subtitle ?? ''}</p>
                </div>
              </div>
            </div>

            <div className="ag-tools">
              <span className={`ag-chip ag-sync is-${syncStatus}`} title={syncLabel} aria-label={syncLabel}>
                <span className="ag-sync-dot" aria-hidden="true" />
                <span className="ag-sync-text">{syncLabel}</span>
              </span>
              <button
                type="button"
                className="ag-chip ag-primary"
                onClick={onExport}
                aria-label={actions.export}
                title={actions.export}
              >
                <Download size={15} />
                <span className="ag-btn-label">{actions.export}</span>
              </button>
              <button
                type="button"
                className="ag-chip"
                onClick={onRefresh}
                disabled={isRefreshing}
                aria-label={isRefreshing ? actions.refreshing : actions.refresh}
                title={isRefreshing ? actions.refreshing : actions.refresh}
              >
                <RefreshCw size={15} className={isRefreshing ? 'ag-spin' : undefined} />
                <span className="ag-btn-label">{isRefreshing ? actions.refreshing : actions.refresh}</span>
              </button>
              <button
                type="button"
                className="ag-chip ag-danger"
                onClick={onClear}
                aria-label={actions.clear}
                title={actions.clear}
              >
                <Trash2 size={15} />
                <span className="ag-btn-label">{actions.clear}</span>
              </button>
              <button
                type="button"
                className="ag-chip ag-logout-chip"
                onClick={onLogout}
                aria-label={actions.logout}
                title={actions.logout}
              >
                <LogOut size={15} />
                <span className="ag-btn-label">{actions.logout}</span>
              </button>
            </div>
          </header>

          <div ref={stageRef} className="ag-stage">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
