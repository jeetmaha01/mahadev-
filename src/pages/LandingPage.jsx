import React, { useState } from 'react';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';

const LandingPage = ({ onNavigate, darkMode, setDarkMode }) => {
  const d = darkMode;

  // Premium Editorial Palette
  const bg = d ? '#050505' : '#E8E6DF'; 
  const textHi = d ? '#F2F2F2' : '#0F0F0F';
  const textLo = d ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.4)';
  const outline = d ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)';
  
  // Sweep hover background color
  const hoverBg = d ? '#1F1F1F' : '#0F0F0F'; 

  const cards = [
    { id: 'create', title: 'Aadhaar ID', desc: 'UIDAI standard biometric template with integrated QR.', num: '01', hoverColor: '#BAE1FF' },
    { id: 'create_voter', title: 'Voter Card', desc: 'ECI electoral photo identity format mapping.', num: '02', hoverColor: '#FFDFBA' },
    { id: 'create_birth', title: 'Birth Cert', desc: 'Municipal registration document with official seals.', num: '03', hoverColor: '#BAFFC9' },
  ];

  const mahadevLetters = ['M', 'A', 'H', 'A', 'D', 'E', 'V'];

  return (
    <div style={{
      height: '100vh', width: '100%', overflow: 'hidden',
      backgroundColor: bg, color: textHi,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      position: 'relative', transition: 'background-color 0.8s cubic-bezier(0.25, 1, 0.5, 1)'
    }}>
      <style>{`
        @keyframes clipReveal {
          0% { clip-path: inset(100% 0 0 0); transform: translateY(40px); opacity: 0; }
          10% { opacity: 1; }
          100% { clip-path: inset(0 0 0 0); transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .layer-title {
          animation: clipReveal 1.4s cubic-bezier(0.77, 0, 0.175, 1) forwards;
          opacity: 0;
        }
        .fancy-text {
          font-family: 'Noto Serif', 'Playfair Display', 'Didot', serif;
          font-style: italic;
          font-weight: 300;
          pointer-events: none; /* Allows hover to pass through to MAHADEV */
        }
        
        /* 7-Color Sweep Hover Effect for MAHADEV — left to right fill */
        .mahadev-word {
          cursor: default;
        }
        .mahadev-word span {
          display: inline-block;
          position: relative;
          transition: transform 0.4s cubic-bezier(0.25, 1, 0.5, 1);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          background-size: 200% 100%;
          background-position: 100% 0;
          transition: background-position 0.5s cubic-bezier(0.25, 1, 0.5, 1), transform 0.4s cubic-bezier(0.25, 1, 0.5, 1);
        }
        .mahadev-word span:nth-child(1) { background-image: linear-gradient(to right, #FFB3BA 50%, rgba(0,0,0,0.2) 50%); }
        .mahadev-word span:nth-child(2) { background-image: linear-gradient(to right, #FFDFBA 50%, rgba(0,0,0,0.2) 50%); }
        .mahadev-word span:nth-child(3) { background-image: linear-gradient(to right, #FFFFBA 50%, rgba(0,0,0,0.2) 50%); }
        .mahadev-word span:nth-child(4) { background-image: linear-gradient(to right, #BAFFC9 50%, rgba(0,0,0,0.2) 50%); }
        .mahadev-word span:nth-child(5) { background-image: linear-gradient(to right, #BAE1FF 50%, rgba(0,0,0,0.2) 50%); }
        .mahadev-word span:nth-child(6) { background-image: linear-gradient(to right, #E6B3FF 50%, rgba(0,0,0,0.2) 50%); }
        .mahadev-word span:nth-child(7) { background-image: linear-gradient(to right, #FFB3E6 50%, rgba(0,0,0,0.2) 50%); }
        .mahadev-word span:hover {
          background-position: 0% 0;
          transform: translateY(-10px);
        }

        /* Sweep Hover Effect CSS for Cards */
        .card-wrap {
          position: relative;
          transition: transform 0.5s cubic-bezier(0.19, 1, 0.22, 1);
          overflow: hidden;
          padding: 24px 32px !important;
          margin: 0 -32px;
          border-radius: 4px;
        }
        .card-wrap::before {
          content: "";
          position: absolute;
          top: 0; left: 0; bottom: 0;
          width: 100%;
          background: var(--card-hover-bg);
          transition: width 0.4s cubic-bezier(0.25, 1, 0.5, 1);
          z-index: -1;
        }
        .card-wrap:hover::before {
          width: 0%;
        }
        .card-wrap:hover {
          transform: translateY(-8px);
        }

        /* Text colors on colored background */
        .card-text-hi { color: #0F0F0F !important; }
        .card-text-lo { color: rgba(0,0,0,0.6) !important; }
        .arrow-ico { color: #0F0F0F !important; }

        /* Text colors revert to site theme on hover */
        .card-wrap:hover .card-text-hi { color: ${textHi} !important; }
        .card-wrap:hover .card-text-lo { color: ${textLo} !important; }
        .card-wrap:hover .arrow-ico {
          transform: translate(4px, -4px);
          color: ${textLo} !important;
        }
        
        .card-text-hi, .card-text-lo, .arrow-ico {
          transition: color 0.4s cubic-bezier(0.25, 1, 0.5, 1), transform 0.4s cubic-bezier(0.25, 1, 0.5, 1);
        }

        .theme-toggle:hover {
          transform: rotate(45deg);
        }
      `}</style>

      {/* Analog Film Grain Texture */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.08'/%3E%3C/svg%3E")`,
        opacity: d ? 0.3 : 0.6
      }} />

      {/* Minimalist Navbar */}
      <nav style={{
        position: 'absolute', top: 0, width: '100%', padding: '32px 48px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        zIndex: 50, boxSizing: 'border-box'
      }}>
        <div style={{ 
          fontSize: '11px', fontWeight: 600, letterSpacing: '0.2em', 
          textTransform: 'uppercase', color: textHi 
        }}>
          Mahadev Prints Document Studio
        </div>
        <button 
          onClick={() => setDarkMode(!d)} 
          className="theme-toggle"
          style={{ 
            background: 'none', border: 'none', color: textHi, cursor: 'pointer',
            transition: 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)', outline: 'none',
            padding: '8px'
          }}
          aria-label="Toggle theme"
        >
          {d ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
        </button>
      </nav>

      {/* Overlapping, Layered Typography Background */}
      <div style={{
        position: 'absolute', top: '36%', left: '50%',
        transform: `translate(-50%, -50%)`,
        textAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        width: '100%', zIndex: 10
      }}>
        {/* Layer 1: Massive Solid Color with Hover Effect */}
        <div style={{ overflow: 'hidden', padding: '20px 0 0', width: '100%' }}>
          <div className="layer-title mahadev-word" style={{
            fontFamily: "'Montserrat', 'Futura', 'Century Gothic', 'Helvetica Neue', sans-serif",
            fontSize: 'clamp(90px, 16vw, 320px)',
            fontWeight: 800,
            lineHeight: 0.75,
            letterSpacing: '0.02em',
            color: outline, /* Initial gray color */
            textTransform: 'uppercase',
            animationDelay: '0.1s',
            display: 'inline-block'
          }}>
            {mahadevLetters.map((letter, index) => (
              <span key={index}>{letter}</span>
            ))}
          </div>
        </div>
        
        {/* Layer 2: Overlapping Elegant Serif */}
        <div style={{ overflow: 'hidden', marginTop: '-9%' }}>
          <div className="layer-title fancy-text" style={{
            fontSize: 'clamp(70px, 12vw, 240px)',
            color: textHi,
            lineHeight: 0.9,
            letterSpacing: '-0.02em',
            animationDelay: '0.3s',
            textShadow: d ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(255,255,255,0.6)' 
          }}>
            Prints
          </div>
        </div>
      </div>

      {/* Interactive Bottom Sections */}
      <div style={{
        position: 'absolute', bottom: '18%', left: 0, width: '100%',
        display: 'flex', justifyContent: 'center', gap: '48px',
        padding: '0 64px', zIndex: 30, flexWrap: 'wrap', boxSizing: 'border-box'
      }}>
        {cards.map((c, i) => (
          <div 
            key={c.id} 
            className="card-wrap"
            onClick={() => onNavigate(c.id)}
            style={{
              '--card-hover-bg': c.hoverColor,
              width: '320px',
              borderTop: `1.5px solid ${outline}`,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              background: 'transparent',
              animation: 'fadeUp 1.2s cubic-bezier(0.19, 1, 0.22, 1) forwards',
              opacity: 0,
              animationDelay: `${0.6 + (i * 0.15)}s`,
            }}
          >
            {/* Card Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <span className="card-text-lo" style={{ fontSize: '11px', fontWeight: 600, color: textLo, letterSpacing: '0.1em' }}>
                {c.num}
              </span>
              <ArrowUpRight 
                className="arrow-ico" 
                size={22} 
                color={textLo} 
                strokeWidth={1.5}
              />
            </div>
            
            {/* Card Title */}
            <h3 className="fancy-text card-text-hi" style={{ 
              fontSize: '32px', 
              margin: '0 0 12px 0',
              color: textHi
            }}>
              {c.title}
            </h3>
            
            {/* Card Desc */}
            <p className="card-text-lo" style={{
              fontSize: '13px',
              color: textLo,
              margin: 0,
              lineHeight: 1.6,
              maxWidth: '85%'
            }}>
              {c.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Subtext below cards */}
      <div style={{
        position: 'absolute', bottom: '11%', width: '100%',
        textAlign: 'center', fontSize: '13px', color: textLo,
        letterSpacing: '0.08em', zIndex: 30, fontWeight: 300
      }}>
        Generate Your Government E-Cards Instantly
      </div>

      {/* Minimal Footer */}
      <footer style={{
        position: 'absolute', bottom: 0, width: '100%',
        textAlign: 'center', fontSize: '10px', fontWeight: 600,
        letterSpacing: '0.15em', color: textLo, textTransform: 'uppercase',
        zIndex: 50, display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '5px'
      }}>
        <span>Mahadev Prints 2026</span>
        <span
          onClick={() => onNavigate('disclaimer')}
          style={{
            cursor: 'pointer',
            backgroundColor: '#000000',
            color: '#FFFFFF',
            padding: '6px 0',
            width: '100%',
            display: 'block',
            textAlign: 'center',
            fontSize: '9px',
            letterSpacing: '0.12em',
          }}
        >
          Disclaimer &amp; Privacy Policy
        </span>
      </footer>

    </div>
  );
};

export default LandingPage;
