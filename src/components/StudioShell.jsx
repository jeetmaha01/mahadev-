import React from 'react';
import { ArrowLeft, CreditCard, FileCheck2, FileText, FolderClock, Moon, Sun, ShieldCheck } from 'lucide-react';

export function getStudioTheme(darkMode, accentKey = 'aadhaar') {
  const d = darkMode;

  const accents = {
    aadhaar: {
      dot: '#60A5FA',
      pillBg: d ? 'rgba(186, 225, 255, 0.12)' : '#DCEEFF',
      pillBorder: d ? 'rgba(186, 225, 255, 0.24)' : '#B8DCFC',
      pillText: d ? '#BAE1FF' : '#0F3D6E',
      soft: d ? 'rgba(186, 225, 255, 0.08)' : 'rgba(186, 225, 255, 0.42)',
      focus: d ? 'rgba(186, 225, 255, 0.55)' : '#1D4ED8',
      focusRing: d ? 'rgba(186, 225, 255, 0.14)' : 'rgba(29, 78, 216, 0.12)',
      chip: '#BAE1FF',
    },
    voter: {
      dot: '#F59E0B',
      pillBg: d ? 'rgba(255, 223, 186, 0.12)' : '#FFF0DC',
      pillBorder: d ? 'rgba(255, 223, 186, 0.24)' : '#F5D3A4',
      pillText: d ? '#FFDFBA' : '#7C3E08',
      soft: d ? 'rgba(255, 223, 186, 0.08)' : 'rgba(255, 223, 186, 0.42)',
      focus: d ? 'rgba(255, 223, 186, 0.55)' : '#B45309',
      focusRing: d ? 'rgba(255, 223, 186, 0.14)' : 'rgba(180, 83, 9, 0.12)',
      chip: '#FFDFBA',
    },
    birth: {
      dot: '#34D399',
      pillBg: d ? 'rgba(186, 255, 201, 0.12)' : '#E0F8E6',
      pillBorder: d ? 'rgba(186, 255, 201, 0.24)' : '#B1E6C0',
      pillText: d ? '#BAFFC9' : '#0F5132',
      soft: d ? 'rgba(186, 255, 201, 0.08)' : 'rgba(186, 255, 201, 0.4)',
      focus: d ? 'rgba(186, 255, 201, 0.55)' : '#15803D',
      focusRing: d ? 'rgba(186, 255, 201, 0.14)' : 'rgba(21, 128, 61, 0.12)',
      chip: '#BAFFC9',
    },
  };

  const accent = accents[accentKey] || accents.aadhaar;

  const bg = d ? '#0A0A0A' : '#E8E6DF';
  const sidebarBg = d ? '#050505' : '#DFDDD5';
  const headerBg = d ? 'rgba(10, 10, 10, 0.82)' : 'rgba(232, 230, 223, 0.82)';
  const cardBg = d ? '#111111' : 'rgba(255, 255, 255, 0.78)';
  const cardBgSolid = d ? '#141414' : '#FAF9F5';
  const previewWell = d ? '#050505' : '#D5D2C8';
  const border = d ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 15, 15, 0.09)';
  const borderStrong = d ? 'rgba(255, 255, 255, 0.15)' : 'rgba(15, 15, 15, 0.16)';
  const inputBg = d ? '#171717' : 'rgba(255, 255, 255, 0.92)';
  const inputBorder = d ? 'rgba(255, 255, 255, 0.10)' : 'rgba(15, 15, 15, 0.12)';
  const textPrimary = d ? '#F2F2F2' : '#0F0F0F';
  const textSecondary = d ? 'rgba(242, 242, 242, 0.68)' : 'rgba(15, 15, 15, 0.62)';
  const textMuted = d ? 'rgba(242, 242, 242, 0.40)' : 'rgba(15, 15, 15, 0.44)';
  const hoverBg = d ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 15, 15, 0.05)';
  const activeNavBg = d ? 'rgba(255, 255, 255, 0.08)' : '#0F0F0F';
  const activeNavText = d ? '#F2F2F2' : '#F8F7F3';

  const inputStyle = {
    backgroundColor: inputBg,
    borderColor: inputBorder,
    color: textPrimary,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  };

  const focusStyle = {
    borderColor: accent.focus,
    boxShadow: `0 0 0 3px ${accent.focusRing}`,
  };

  const primaryBtnStyle = {
    backgroundColor: d ? '#F2F2F2' : '#0F0F0F',
    color: d ? '#0A0A0A' : '#F8F7F3',
    border: `1px solid ${d ? '#F2F2F2' : '#0F0F0F'}`,
    boxShadow: d
      ? '0 4px 16px rgba(0, 0, 0, 0.35)'
      : '0 4px 14px rgba(15, 15, 15, 0.14)',
  };

  const secondaryBtnStyle = {
    backgroundColor: d ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.72)',
    color: textPrimary,
    border: `1px solid ${borderStrong}`,
  };

  const translateBtnStyle = {
    backgroundColor: d ? '#262626' : '#0F0F0F',
    color: d ? '#F2F2F2' : '#FAF9F5',
    border: `1px solid ${d ? 'rgba(255,255,255,0.12)' : '#0F0F0F'}`,
  };

  const dangerBg = d ? 'rgba(239, 68, 68, 0.10)' : '#FEF2F2';
  const dangerBorder = d ? 'rgba(239, 68, 68, 0.25)' : '#FECACA';
  const dangerText = d ? '#FCA5A5' : '#B91C1C';

  return {
    d,
    accent,
    bg,
    sidebarBg,
    headerBg,
    cardBg,
    cardBgSolid,
    previewWell,
    border,
    borderStrong,
    inputBg,
    inputBorder,
    textPrimary,
    textSecondary,
    textMuted,
    hoverBg,
    activeNavBg,
    activeNavText,
    inputStyle,
    focusStyle,
    primaryBtnStyle,
    secondaryBtnStyle,
    translateBtnStyle,
    dangerBg,
    dangerBorder,
    dangerText,
  };
}

export const SectionHeading = ({ index, title, subtitle, theme, right }) => (
  <div
    className="flex flex-wrap items-end justify-between gap-2 pb-2.5 border-b"
    style={{ borderColor: theme.border }}
  >
    <div className="flex items-baseline gap-2.5">
      <span
        className="text-[10px] font-semibold tracking-[0.2em] tabular-nums"
        style={{ color: theme.textMuted }}
      >
        {index}
      </span>
      <h3
        className="text-[12px] font-semibold uppercase tracking-[0.16em]"
        style={{ color: theme.textPrimary }}
      >
        {title}
      </h3>
      {subtitle && (
        <span className="text-[11px] font-normal" style={{ color: theme.textMuted }}>
          {subtitle}
        </span>
      )}
    </div>
    {right}
  </div>
);

const NAV_GROUPS = [
  {
    heading: 'Aadhaar Suite',
    items: [
      { id: 'create', label: 'Create Aadhaar', icon: CreditCard, dot: '#BAE1FF' },
      { id: 'generated', label: 'Saved Records', icon: FolderClock, dot: '#BAE1FF' },
    ],
  },
  {
    heading: 'Other Documents',
    items: [
      { id: 'create_voter', label: 'Voter Card', icon: FileText, dot: '#FFDFBA' },
      { id: 'create_birth', label: 'Birth Certificate', icon: FileCheck2, dot: '#BAFFC9' },
    ],
  },
];

export default function StudioShell({
  activePage,
  subtitle,
  breadcrumb,
  accentKey = 'aadhaar',
  darkMode,
  setDarkMode,
  onNavigate,
  headerBadge,
  headerActions,
  children,
}) {
  const theme = getStudioTheme(darkMode, accentKey);

  return (
    <div
      className="flex min-h-screen w-full transition-colors duration-300 studio-root"
      style={{
        backgroundColor: theme.bg,
        color: theme.textPrimary,
        colorScheme: theme.d ? 'dark' : 'light',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Subtle film grain overlay (non-interactive, sits behind content) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          opacity: theme.d ? 0.2 : 0.35,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Sticky Editorial Sidebar */}
      <aside
        className="w-[228px] shrink-0 hidden md:flex flex-col border-r sticky top-0 h-screen z-20 transition-colors duration-300"
        style={{
          backgroundColor: theme.sidebarBg,
          borderColor: theme.border,
        }}
      >
        {/* Brand lockup */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="px-5 pt-6 pb-5 border-b text-left group transition-opacity hover:opacity-85"
          style={{ borderColor: theme.border }}
        >
          <div className="flex items-baseline gap-1.5 leading-none">
            <span
              className="text-[13px] font-black tracking-[0.08em] uppercase"
              style={{ color: theme.textPrimary }}
            >
              Mahadev
            </span>
            <span
              className="text-[18px] italic font-light"
              style={{
                fontFamily: "'Noto Serif', 'Playfair Display', Georgia, serif",
                color: theme.textPrimary,
              }}
            >
              Prints
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: theme.accent.chip }}
            />
            <span
              className="text-[9px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: theme.textMuted }}
            >
              {subtitle || 'Document Studio'}
            </span>
          </div>
        </button>

        {/* Navigation Groups */}
        <nav className="flex-1 px-3 py-5 flex flex-col gap-6 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="flex flex-col gap-1">
              <div
                className="text-[9px] font-semibold uppercase tracking-[0.2em] px-2.5 mb-1.5"
                style={{ color: theme.textMuted }}
              >
                {group.heading}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full text-left transition-all duration-200 cursor-pointer"
                    style={{
                      backgroundColor: isActive ? theme.activeNavBg : 'transparent',
                      color: isActive ? theme.activeNavText : theme.textSecondary,
                      boxShadow: isActive && !theme.d ? '0 2px 8px rgba(15,15,15,0.12)' : 'none',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.backgroundColor = theme.hoverBg;
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                    <span className={`text-[12px] flex-1 ${isActive ? 'font-semibold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0 transition-opacity"
                      style={{
                        backgroundColor: item.dot,
                        opacity: isActive ? 1 : 0.45,
                      }}
                    />
                  </button>
                );
              })}
            </div>
          ))}

          {/* Legal Link */}
          <div className="mt-auto pt-2">
            <button
              type="button"
              onClick={() => onNavigate('disclaimer')}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg w-full text-left transition-colors cursor-pointer"
              style={{ color: theme.textMuted }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = theme.hoverBg;
                e.currentTarget.style.color = theme.textPrimary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = theme.textMuted;
              }}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
              <span className="text-[11px] font-medium">Privacy &amp; Terms</span>
            </button>
          </div>
        </nav>

        {/* Bottom Controls */}
        <div
          className="px-3 py-4 border-t flex flex-col gap-1.5"
          style={{ borderColor: theme.border }}
        >
          <button
            type="button"
            onClick={() => setDarkMode(!theme.d)}
            className="w-full flex items-center justify-between text-[11px] font-medium px-3 py-2 rounded-lg border transition-all cursor-pointer"
            style={{
              color: theme.textSecondary,
              backgroundColor: theme.d ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.55)',
              borderColor: theme.border,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = theme.borderStrong;
              e.currentTarget.style.color = theme.textPrimary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = theme.border;
              e.currentTarget.style.color = theme.textSecondary;
            }}
          >
            <span className="flex items-center gap-2">
              {theme.d ? <Sun className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />}
              {theme.d ? 'Light Studio' : 'Dark Studio'}
            </span>
            <span
              className="text-[9px] uppercase tracking-[0.14em]"
              style={{ color: theme.textMuted }}
            >
              {theme.d ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full flex items-center gap-2 text-[11px] font-medium px-3 py-2 rounded-lg transition-colors cursor-pointer"
            style={{ color: theme.textMuted }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = theme.textPrimary;
              e.currentTarget.style.backgroundColor = theme.hoverBg;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = theme.textMuted;
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            Back to Home
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Sticky Top Header */}
        <header
          className="sticky top-0 z-30 border-b px-5 md:px-7 py-3 flex items-center justify-between gap-4 backdrop-blur-md transition-colors duration-300"
          style={{
            backgroundColor: theme.headerBg,
            borderColor: theme.border,
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-1.5 text-[11px] font-medium transition-colors shrink-0 cursor-pointer"
              style={{ color: theme.textMuted }}
              onMouseEnter={(e) => (e.currentTarget.style.color = theme.textPrimary)}
              onMouseLeave={(e) => (e.currentTarget.style.color = theme.textMuted)}
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">Studio</span>
            </button>
            <span style={{ color: theme.borderStrong }}>/</span>
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: theme.accent.chip }}
            />
            <span
              className="text-[12px] font-semibold tracking-tight truncate"
              style={{ color: theme.textPrimary }}
            >
              {breadcrumb}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {headerBadge}
            {headerActions}
            {/* Compact theme button for mobile where sidebar is hidden */}
            <button
              type="button"
              onClick={() => setDarkMode(!theme.d)}
              className="md:hidden p-2 rounded-lg border transition-colors cursor-pointer"
              style={{
                borderColor: theme.border,
                color: theme.textSecondary,
                backgroundColor: theme.cardBg,
              }}
              aria-label="Toggle theme"
            >
              {theme.d ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
