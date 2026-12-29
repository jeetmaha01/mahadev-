import React from 'react';
import { ArrowLeft } from 'lucide-react';

const DisclaimerPage = ({ onNavigate, darkMode }) => {
  const d = darkMode;
  const bg = d ? '#0A0A0A' : '#E8E6DF';
  const headerBg = d ? 'rgba(10, 10, 10, 0.85)' : 'rgba(232, 230, 223, 0.85)';
  const cardBg = d ? '#111111' : 'rgba(255, 255, 255, 0.72)';
  const textHi = d ? '#F2F2F2' : '#0F0F0F';
  const textMid = d ? 'rgba(242,242,242,0.62)' : 'rgba(15,15,15,0.62)';
  const textLo = d ? 'rgba(242,242,242,0.40)' : 'rgba(15,15,15,0.45)';
  const border = d ? 'rgba(255,255,255,0.08)' : 'rgba(15,15,15,0.10)';

  const sections = [
    {
      tag: 'Disclaimer',
      title: 'About This Tool',
      body: `This tool is a private, password-protected document printing assistant. It does not generate, create, forge, or fabricate any government documents. It only helps format and print real, government-issued ID information — such as Aadhaar Card, Voter ID, or Birth Certificate — in a clean, readable layout for personal emergency use.`,
    },
    {
      tag: 'Disclaimer',
      title: 'Why This Tool Exists',
      body: `There are situations where a person urgently needs their government ID but cannot access the original. The card may have been lost, stolen, or misplaced. In other cases, the person may have applied for a replacement but must wait several days for it to arrive. This tool was built to help in those emergency situations — allowing the person to print a temporary reference copy of their own real ID so they are not stuck waiting.`,
    },
    {
      tag: 'Disclaimer',
      title: 'Not an Official Government Service',
      body: `This tool is not affiliated with, endorsed by, or connected to UIDAI, the Election Commission of India, any Municipal Corporation, or any other government body of India. It is a private internal tool. All ID numbers and document data entered here are real, government-issued information provided by the user themselves. We only assist with formatting and printing — nothing more.`,
    },
    {
      tag: 'Disclaimer',
      title: 'Authorised Use Only',
      body: `This tool is strictly for internal use only. Only the people who built and own this tool are permitted to use it. No one else has the right to access or use it.`,
    },
    {
      tag: 'Privacy Policy',
      title: 'No Data Collection',
      body: `This tool does not collect, record, save, transmit, or share any personal information entered by the user. There is no database, no backend storage, and no analytics tracking of personal data. All information entered — including names, ID numbers, dates, and addresses — exists only within the user's browser session and is never sent to any server or third party.`,
    },
    {
      tag: 'Privacy Policy',
      title: 'Cookies & Tracking',
      body: `This tool does not use advertising cookies, third-party trackers, or analytics services. A session token is stored in your browser's session storage only to maintain your login state during the current session. This token is automatically cleared when you close the browser tab.`,
    },
    {
      tag: 'Privacy Policy',
      title: 'Third-Party Services',
      body: `This tool loads fonts from Google Fonts for display purposes only. No personal information entered in this tool is shared with Google or any other third party. The tool operates as a client-side application — meaning all processing happens entirely within your browser.`,
    },
    {
      tag: 'Privacy Policy',
      title: 'Developer Liability',
      body: `This tool is developed and provided as a technical utility only. The developer takes no responsibility for how this tool is used by any individual. All use is at the user's own risk and responsibility.`,
    },

  ];

  // Group sections by tag
  const grouped = ['Disclaimer', 'Privacy Policy'];

  return (
    <div style={{
      minHeight: '100vh', width: '100%',
      backgroundColor: bg, color: textHi,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      boxSizing: 'border-box',
      position: 'relative',
    }}>
      {/* Subtle grain */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          opacity: d ? 0.2 : 0.35,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Sticky Header */}
      <header
        className="sticky top-0 z-20 border-b px-6 py-3.5 flex items-center justify-between backdrop-blur-md"
        style={{ backgroundColor: headerBg, borderColor: border }}
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-opacity hover:opacity-65 cursor-pointer"
          style={{ color: textHi, background: 'none', border: 'none', padding: 0 }}
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
          Back to Studio
        </button>
        <div className="flex items-baseline gap-1.5 leading-none">
          <span className="text-[11px] font-black tracking-[0.12em] uppercase" style={{ color: textHi }}>Mahadev</span>
          <span className="text-[15px] italic font-light" style={{ fontFamily: "'Noto Serif', 'Playfair Display', Georgia, serif", color: textHi }}>Prints</span>
        </div>
      </header>

      <div className="relative z-10 max-w-[780px] mx-auto px-6 py-14 md:py-20 studio-fade-in">

        {/* Header */}
        <p style={{
          fontSize: '10px', letterSpacing: '0.24em', textTransform: 'uppercase',
          color: textLo, marginBottom: '16px', fontWeight: 600
        }}>
          Legal Documents
        </p>
        <h1 style={{ fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: 300, marginBottom: '12px', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
          Disclaimer &amp;{' '}
          <span className="italic" style={{ fontFamily: "'Noto Serif', 'Playfair Display', Georgia, serif" }}>
            Privacy Policy
          </span>
        </h1>
        <p style={{ fontSize: '13px', color: textLo, fontWeight: 400, marginBottom: '48px' }}>
          Last updated: September 2026 &nbsp;&bull;&nbsp; Mahadev Prints &mdash; Private Internal Tool
        </p>

        {/* Render grouped sections */}
        {grouped.map((group) => (
          <div
            key={group}
            className="rounded-2xl border px-6 md:px-8 pt-6 pb-2 mb-8 backdrop-blur-md"
            style={{
              backgroundColor: cardBg,
              borderColor: border,
              boxShadow: d ? '0 10px 40px rgba(0,0,0,0.35)' : '0 8px 32px rgba(15,15,15,0.04)',
            }}
          >
            {/* Group heading */}
            <div style={{
              borderBottom: `1px solid ${border}`,
              paddingBottom: '14px',
            }}>
              <p style={{
                fontSize: '10px', letterSpacing: '0.22em',
                textTransform: 'uppercase', color: textLo,
                fontWeight: 700, margin: 0
              }}>
                {group}
              </p>
            </div>

            {sections.filter(s => s.tag === group).map((section, i, arr) => (
              <div
                key={i}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 py-6"
                style={{
                  borderBottom: i === arr.length - 1 ? 'none' : `1px solid ${border}`,
                }}
              >
                <div className="md:col-span-1">
                  <p style={{
                    fontSize: '10px', letterSpacing: '0.16em',
                    textTransform: 'uppercase', color: textLo,
                    fontWeight: 600, marginBottom: '6px'
                  }}>
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h2 style={{ fontSize: '15px', fontWeight: 600, lineHeight: 1.4, margin: 0, color: textHi }}>
                    {section.title}
                  </h2>
                </div>
                <p className="md:col-span-2" style={{
                  fontSize: '14px', lineHeight: 1.8,
                  color: textMid, fontWeight: 400, margin: 0
                }}>
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        ))}

        {/* Footer note */}
        <div className="pt-2 text-center">
          <p style={{ fontSize: '12px', color: textLo, fontWeight: 400, lineHeight: 1.7 }}>
            This document applies to all users of Mahadev Prints. For questions, contact the tool administrator directly.
          </p>
        </div>

      </div>
    </div>
  );
};

export default DisclaimerPage;
