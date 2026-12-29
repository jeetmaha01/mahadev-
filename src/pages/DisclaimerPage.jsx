import React from 'react';

const DisclaimerPage = ({ onNavigate, darkMode }) => {
  const d = darkMode;
  const bg = d ? '#050505' : '#F5F4F0';
  const textHi = d ? '#F2F2F2' : '#0F0F0F';
  const textLo = d ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.5)';
  const border = d ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)';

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
      padding: '60px 24px 80px',
      boxSizing: 'border-box',
    }}>

      {/* Back */}
      <button
        onClick={() => onNavigate('home')}
        style={{
          background: 'none', border: `1px solid ${border}`,
          color: textLo, cursor: 'pointer',
          padding: '8px 20px', borderRadius: '4px',
          fontSize: '11px', letterSpacing: '0.12em',
          textTransform: 'uppercase', marginBottom: '56px',
          display: 'block', transition: 'opacity 0.2s'
        }}
        onMouseEnter={e => e.target.style.opacity = '0.6'}
        onMouseLeave={e => e.target.style.opacity = '1'}
      >
        Back
      </button>

      <div style={{ maxWidth: '720px', margin: '0 auto' }}>

        {/* Header */}
        <p style={{
          fontSize: '11px', letterSpacing: '0.22em', textTransform: 'uppercase',
          color: textLo, marginBottom: '14px', fontWeight: 500
        }}>
          Legal Documents
        </p>
        <h1 style={{ fontSize: '40px', fontWeight: 700, marginBottom: '8px', lineHeight: 1.15 }}>
          Disclaimer &amp; Privacy Policy
        </h1>
        <p style={{ fontSize: '14px', color: textLo, fontWeight: 300, marginBottom: '56px' }}>
          Last updated: September 2026 &nbsp;&bull;&nbsp; Mahadev Prints &mdash; Private Internal Tool
        </p>

        {/* Render grouped sections */}
        {grouped.map((group) => (
          <div key={group} style={{ marginBottom: '56px' }}>

            {/* Group heading */}
            <div style={{
              borderBottom: `1px solid ${border}`,
              paddingBottom: '12px',
              marginBottom: '0',
            }}>
              <p style={{
                fontSize: '10px', letterSpacing: '0.22em',
                textTransform: 'uppercase', color: textLo,
                fontWeight: 700, margin: 0
              }}>
                {group}
              </p>
            </div>

            {sections.filter(s => s.tag === group).map((section, i) => (
              <div key={i} style={{
                borderBottom: `1px solid ${border}`,
                padding: '28px 0',
                display: 'grid',
                gridTemplateColumns: '1fr 2fr',
                gap: '24px',
              }}>
                <div>
                  <p style={{
                    fontSize: '11px', letterSpacing: '0.1em',
                    textTransform: 'uppercase', color: textLo,
                    fontWeight: 600, marginBottom: '6px'
                  }}>
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h2 style={{ fontSize: '16px', fontWeight: 600, lineHeight: 1.4, margin: 0 }}>
                    {section.title}
                  </h2>
                </div>
                <p style={{
                  fontSize: '15px', lineHeight: 1.8,
                  color: textLo, fontWeight: 300, margin: 0
                }}>
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        ))}

        {/* Footer note */}
        <div style={{ paddingTop: '16px' }}>
          <p style={{ fontSize: '13px', color: textLo, fontWeight: 300, lineHeight: 1.7 }}>
            This document applies to all users of Mahadev Prints. For questions, contact the tool administrator directly.
          </p>
        </div>

      </div>
    </div>
  );
};

export default DisclaimerPage;
