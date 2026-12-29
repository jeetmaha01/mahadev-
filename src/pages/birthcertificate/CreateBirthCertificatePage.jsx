import React, { useState, useRef, useEffect } from 'react';
import { FileText, ArrowLeft, Moon, Sun, Download, Loader2 } from 'lucide-react';

import jsPDF from 'jspdf';
import birthCertTemplate from './template/BirthCertificate.png';

// ─── QR Code size — change this value manually to resize the QR on the certificate ───
const QR_SIZE = 140; // pixels on the 1128-wide canvas

// ─── QR Generator (free — uses qrcode library from CDN) ──────────────────────
const generateQRDataURL = (text, size = 400) => {
  return new Promise((resolve) => {
    if (!text) { resolve(null); return; }

    const doGenerate = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      window.QRCode.toCanvas(canvas, text, { width: size, margin: 1 }, (err) => {
        resolve(err ? null : canvas.toDataURL('image/png'));
      });
    };

    if (window.QRCode) { doGenerate(); return; }

    const existing = document.getElementById('qrcode-script');
    if (existing) {
      existing.addEventListener('load', doGenerate);
      return;
    }
    const script = document.createElement('script');
    script.id = 'qrcode-script';
    script.src = 'https://cdn.jsdelivr.net/npm/qrcode/build/qrcode.min.js';
    script.onload = doGenerate;
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
};

// ─── Overlay Text helper ──────────────────────────────────────────────────────
const OT = ({
  top, left, width, children,
  fontSize = 15, fontWeight = 'bold', fontFamily = '"Noto Serif Khojki", "Noto Serif", serif',
  color = '#000', wrap = false, textAlign = 'left',
}) => (
  <div style={{
    position: 'absolute',
    top, left, width,
    fontSize: `${fontSize}px`,
    fontWeight,
    fontFamily,
    color,
    lineHeight: 1.25,
    whiteSpace: wrap ? 'pre-wrap' : 'nowrap',
    overflow: 'visible',
    zIndex: 2,
    pointerEvents: 'none',
    textAlign,
  }}>
    {children}
  </div>
);

// ─── Simple Input ─────────────────────────────────────────────────────────────
const Field = ({ label, name, value, onChange, placeholder, type = 'text', isSelect = false, isTextArea = false, rows = 2, inputStyle, focusStyle }) => (
  <div className="flex flex-col gap-1">
    <label className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#57534e' }}>{label}</label>
    {isSelect ? (
      <select name={name} value={value} onChange={onChange} className="w-full rounded-lg px-3 py-2.5 text-[13px] border outline-none" style={inputStyle}>
        <option value="Select">Select</option>
        <option value="MALE">MALE</option>
        <option value="FEMALE">FEMALE</option>
        <option value="OTHER">OTHER</option>
      </select>
    ) : isTextArea ? (
      <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} rows={rows}
        className="w-full rounded-lg px-3 py-2.5 text-[13px] border outline-none"
        style={{ ...inputStyle, resize: 'vertical' }}
        onFocus={e => Object.assign(e.target.style, focusStyle)}
        onBlur={e => Object.assign(e.target.style, { borderColor: inputStyle.borderColor, boxShadow: 'none' })}
      />
    ) : (
      <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full rounded-lg px-3 py-2.5 text-[13px] border outline-none"
        style={inputStyle}
        onFocus={e => Object.assign(e.target.style, focusStyle)}
        onBlur={e => Object.assign(e.target.style, { borderColor: inputStyle.borderColor, boxShadow: 'none' })}
      />
    )}
  </div>
);


// ─── Single source of truth for all field positions ────────────────────────
// ✅ Change a value here → both live preview AND downloaded PDF update automatically.
// top/left/width are all percentages (0–100) of the 1128×1595 canvas.
const POSITIONS = {
  sNo:              { top: 7.8, left: 15.0, width: 25, fontSize: 25 },
  formNo1:          { top:  3.5, left: 91.0, width: 12, fontSize: 24 },
  formNo2:          { top:  5.5, left: 91.0, width: 18, fontSize: 24 },
  name:             { top: 45.5, left: 38.0, width: 58, fontSize: 21 },
  sex:              { top: 49, left: 38.0, width: 40, fontSize: 21 },
  dobPlace:         { top: 53.5, left: 38.0, width: 58, fontSize: 21 },
  fatherName:       { top: 58, left: 38.0, width: 58, fontSize: 21 },
  motherName:       { top: 62, left: 38.0, width: 58, fontSize: 21 },
  registrationNo:   { top: 66, left: 38.0, width: 58, fontSize: 24 },
  registrationDate: { top: 70, left: 38.0, width: 40, fontSize: 24 },
  issuedDate:       { top: 74, left: 38.0, width: 40, fontSize: 24 },
  placeDistrict:    { top: 78.5, left: 38.0, width: 58, fontSize: 21 },
  registrarName:    { top: 88, left: 33.0, width: 38, fontSize: 24 },
  signedOn:         { top: 90.4, left: 54.2, width: 22, fontSize: 21 },
  signingCode:      { top: 90.3, left: 70.8, width: 20, fontSize: 21 },
  qr:               { top: 80.4, left:  6.6 },
};

// ─── Main Component ───────────────────────────────────────────────────────────
const CreateBirthCertificatePage = ({ onNavigate, darkMode, setDarkMode }) => {
  const d = darkMode;

  // ── Editorial Dark Theme — matches LandingPage ──
  const bg = d ? '#080808' : '#E8E6DF';
  const sidebarBg = d ? 'rgba(5, 5, 5, 0.97)' : 'rgba(225, 223, 216, 0.97)';
  const cardBg = d ? 'rgba(18, 18, 18, 0.92)' : 'rgba(255, 255, 255, 0.72)';
  const border = d ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.09)';
  const inputBg = d ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.75)';
  const inputBorder = d ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.12)';
  const textPrimary = d ? '#F2F2F2' : '#111111';
  const textMuted = d ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.4)';
  const accentGreen = d ? '#c8b89a' : '#1e3a8a';
  const accentLight = d ? 'rgba(200,184,154,0.12)' : 'rgba(30, 58, 138, 0.08)';
  const buttonBg = d ? 'rgba(242,242,242,0.1)' : 'rgba(17,17,17,0.88)';

  const inputStyle = { backgroundColor: inputBg, borderColor: inputBorder, color: textPrimary, fontFamily: "'Inter', sans-serif" };
  const focusStyle = { borderColor: d ? '#c8b89a' : '#1e3a8a', boxShadow: `0 0 0 3px ${accentLight}` };
  const buttonStyle = {
    backgroundColor: buttonBg,
    border: `1px solid ${border}`,
    color: d ? '#F2F2F2' : '#ffffff',
    fontFamily: "'Inter', sans-serif",
    letterSpacing: '0.05em',
    boxShadow: d ? 'none' : '0 2px 8px rgba(0,0,0,0.15)',
  };

  const [form, setForm] = useState({
    // ── TEMP sample data for position tuning — clear when done ──
    sNo: '',
    formNo: '',
    name: '',
    sex: 'Select',
    dob: '',
    birthPlace: '',
    fatherName: '',
    motherName: '',
    registrationNo: '',
    registrationDate: '',
    issuedDate: '',
    signedOn: '',
    placeDistrict: '',
    registrarName: '',
    signingCode: '',
  });

  const [qrDataURL, setQrDataURL] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0, pctX: '0', pctY: '0', show: false });
  const previewRef = useRef(null);

  // Auto-generate QR when key fields change
  useEffect(() => {
    const { name, registrationNo, registrationDate, dob, fatherName, motherName, sex } = form;
    if (!name && !registrationNo) { setQrDataURL(null); return; }
    const lines = [
      name && `Name Of The Child - ${name}`,
      registrationNo && `Registration Number - ${registrationNo}`,
      registrationDate && `Registration Date - ${registrationDate}`,
      dob && `DOB. - ${dob}`,
      fatherName && `Name of Father - ${fatherName}`,
      motherName && `Name Of Mother - ${motherName}`,
      sex && sex !== '' && sex !== 'Select' && `Gender - ${sex.trim()}`,
    ].filter(Boolean).join('\n');
    generateQRDataURL(lines, 400).then(url => setQrDataURL(url));
  }, [form.name, form.registrationNo, form.registrationDate, form.dob, form.fatherName, form.motherName, form.sex]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      // ── Canvas dimensions (must match CANVAS_W / CANVAS_H) ──────────────────
      const CW = 1128, CH = 1595;

      // ── Scale up 4× for print quality ───────────────────────────────────────
      const SCALE = 4;
      const W = CW * SCALE, H = CH * SCALE;

      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // ── 1. Draw background template ─────────────────────────────────────────
      await new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => { ctx.drawImage(img, 0, 0, W, H); resolve(); };
        img.onerror = reject;
        img.src = birthCertTemplate;
      });

      // ── 2. Helper: draw text at percentage positions ─────────────────────────
      // pos: { topPct, leftPct } — same percentages used in the overlay OT components
      // align: 'left' (default) | 'center' — mirrors CSS textAlign on OT component
      //   For 'center': leftPct is the LEFT edge of the zone, widthPct is the zone width.
      //   The canvas textAlign is set to 'center' and x is moved to the zone's midpoint.
      const drawText = (text, topPct, leftPct, {
        fontSize = 21,
        fontWeight = 'bold',
        fontFamily = 'Noto Serif, serif',
        color = '#000000',
        maxWidthPct = 58,
        align = 'left',
      } = {}) => {
        if (!text) return;
        const y = (topPct / 100) * H;
        const maxWidth = (maxWidthPct / 100) * W;
        ctx.save();
        ctx.fillStyle = color;
        ctx.font = `${fontWeight} ${fontSize * SCALE}px ${fontFamily}`;
        ctx.textBaseline = 'top';
        if (align === 'center') {
          // x = center of the zone (leftPct + maxWidthPct/2)
          const x = ((leftPct + maxWidthPct / 2) / 100) * W;
          ctx.textAlign = 'center';
          ctx.fillText(text, x, y, maxWidth);
        } else {
          const x = (leftPct / 100) * W;
          ctx.textAlign = 'left';
          ctx.fillText(text, x, y, maxWidth);
        }
        ctx.restore();
      };

      // ── 3. Draw each field — all positions come from POSITIONS constant above ──
      const P = POSITIONS;
      if (form.sNo)            drawText(form.sNo,           P.sNo.top,              P.sNo.left,              { fontSize: P.sNo.fontSize,              maxWidthPct: P.sNo.width });
      if (form.formNo) {
                               drawText(form.formNo,        P.formNo1.top,          P.formNo1.left,          { fontSize: P.formNo1.fontSize,          maxWidthPct: P.formNo1.width });
                               drawText(form.formNo,        P.formNo2.top,          P.formNo2.left,          { fontSize: P.formNo2.fontSize,          maxWidthPct: P.formNo2.width });
      }
      if (form.name)           drawText(form.name,          P.name.top,             P.name.left,             { fontSize: P.name.fontSize,             maxWidthPct: P.name.width });
      if (form.sex && form.sex !== 'Select')
                               drawText(form.sex,           P.sex.top,              P.sex.left,              { fontSize: P.sex.fontSize,              maxWidthPct: P.sex.width });
      const dobPlace = [form.dob, form.birthPlace].filter(Boolean).join(', ');
      if (dobPlace)            drawText(dobPlace,           P.dobPlace.top,         P.dobPlace.left,         { fontSize: P.dobPlace.fontSize,         maxWidthPct: P.dobPlace.width });
      if (form.fatherName)     drawText(form.fatherName,   P.fatherName.top,       P.fatherName.left,       { fontSize: P.fatherName.fontSize,       maxWidthPct: P.fatherName.width });
      if (form.motherName)     drawText(form.motherName,   P.motherName.top,       P.motherName.left,       { fontSize: P.motherName.fontSize,       maxWidthPct: P.motherName.width });
      if (form.registrationNo) drawText(form.registrationNo, P.registrationNo.top, P.registrationNo.left,   { fontSize: P.registrationNo.fontSize,   maxWidthPct: P.registrationNo.width });
      if (form.registrationDate) drawText(form.registrationDate, P.registrationDate.top, P.registrationDate.left, { fontSize: P.registrationDate.fontSize, maxWidthPct: P.registrationDate.width });
      if (form.issuedDate)     drawText(form.issuedDate,   P.issuedDate.top,       P.issuedDate.left,       { fontSize: P.issuedDate.fontSize,       maxWidthPct: P.issuedDate.width });

      // Place/District — may wrap; draw each line separately
      if (form.placeDistrict) {
        const lines = form.placeDistrict.split('\n');
        lines.forEach((line, i) => {
          drawText(line, P.placeDistrict.top + i * 2.5, P.placeDistrict.left, { fontSize: P.placeDistrict.fontSize, maxWidthPct: P.placeDistrict.width });
        });
      }

      if (form.registrarName)  drawText(form.registrarName, P.registrarName.top,  P.registrarName.left, { fontSize: P.registrarName.fontSize,  maxWidthPct: P.registrarName.width, align: 'center' });
      if (form.signedOn)       drawText(form.signedOn,      P.signedOn.top,       P.signedOn.left,      { fontSize: P.signedOn.fontSize,       maxWidthPct: P.signedOn.width });
      if (form.signingCode)    drawText(form.signingCode,   P.signingCode.top,    P.signingCode.left,   { fontSize: P.signingCode.fontSize,    maxWidthPct: P.signingCode.width });

      // ── 4. Draw QR code ──────────────────────────────────────────────────────
      if (qrDataURL) {
        await new Promise((resolve) => {
          const qrImg = new Image();
          qrImg.onload = () => {
            const qrX = (6.6 / 100) * W;
            const qrY = (POSITIONS.qr.top / 100) * H;
            const qrSize = QR_SIZE * SCALE;
            ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
            resolve();
          };
          qrImg.onerror = resolve; // skip QR on error, don't break PDF
          qrImg.src = qrDataURL;
        });
      }

      // ── 5. Export to PDF ─────────────────────────────────────────────────────
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');
      pdf.save(form.name ? `${form.name.trim()}_Birth_Certificate.pdf` : 'Birth_Certificate.pdf');
    } catch (err) {
      console.error('Download failed:', err);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Template canvas dimensions (match voter pattern: 1128 x 1595)
  const CANVAS_W = 1128;
  const CANVAS_H = 1595;
  const SCALE = 0.559; // fits in 630px wide preview

  return (
    <div className="flex h-screen overflow-hidden transition-colors duration-300" style={{ background: bg }}>

      {/* ── Sidebar ── */}
      <aside className="w-56 shrink-0 flex flex-col border-r transition-colors" style={{ backgroundColor: sidebarBg, borderColor: border }}>
        <div className="h-16 flex items-center px-4 border-b" style={{ borderColor: border }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mr-2.5" style={{ backgroundColor: accentGreen }}>
            <FileText className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <div className="text-[11px] font-black tracking-tight leading-none" style={{ color: textPrimary }}>MAHADEV PRINTS</div>
            <div className="text-[8px] tracking-widest uppercase mt-0.5" style={{ color: textMuted }}>Birth Cert. Gen</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          <div className="text-[9px] font-bold uppercase tracking-widest px-2 mb-1" style={{ color: textMuted }}>Services</div>
          <button
            onClick={() => onNavigate('create_birth')}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full text-left"
            style={{ backgroundColor: d ? '#1a2410' : '#ecfccb', color: d ? '#a3d43a' : '#4d7c0f' }}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-bold">Birth Certificate</span>
          </button>
        </nav>

        <div className="px-3 pb-5 flex flex-col gap-2">
          <button onClick={() => setDarkMode(!d)}
            className="w-full flex items-center gap-2 text-[11px] px-2 py-2 rounded-lg"
            style={{ color: textMuted, backgroundColor: d ? '#2e3330' : '#e5e7eb' }}>
            {d ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {d ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button onClick={() => onNavigate('home')}
            className="w-full flex items-center gap-2 text-[11px] px-2 py-2 rounded-lg"
            style={{ color: textMuted }}
            onMouseEnter={e => e.currentTarget.style.color = accentGreen}
            onMouseLeave={e => e.currentTarget.style.color = textMuted}>
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 overflow-y-auto bg-black/5">

        {/* ── Form ── */}
        <div className="w-full border-b" style={{ backgroundColor: cardBg, borderColor: border }}>

          {/* Sticky header */}
          <div className="p-4 border-b sticky top-0 z-10 flex justify-between items-center backdrop-blur"
            style={{ backgroundColor: cardBg, borderColor: border }}>
            <div>
              <h1 className="text-lg font-black tracking-tight" style={{ color: textPrimary }}>Birth Certificate</h1>
              <p className="text-[11px] mt-0.5" style={{ color: textMuted }}>Fill details below — they appear live on your template.</p>
            </div>
            <button onClick={handleDownloadPDF} disabled={isDownloading}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-white text-xs font-bold hover:scale-[1.02] disabled:opacity-50"
              style={buttonStyle}>
              {isDownloading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Downloading...</>
                : <><Download className="w-4 h-4" /> Download PDF</>}
            </button>
          </div>

          {/* Input grid — clean minimal labels, no bilingual titles */}
          <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">

            <Field label="S.No" name="sNo" value={form.sNo} onChange={handleChange} placeholder="10329011682565" {...{ inputStyle, focusStyle }} />
            <Field label="Form No" name="formNo" value={form.formNo} onChange={handleChange} placeholder="5" {...{ inputStyle, focusStyle }} />
            <Field label="Registration No" name="registrationNo" value={form.registrationNo} onChange={handleChange} placeholder="10329011682565" {...{ inputStyle, focusStyle }} />
            <Field label="Sex" name="sex" value={form.sex} onChange={handleChange} isSelect {...{ inputStyle, focusStyle }} />

            <div className="col-span-2">
              <Field label="Name" name="name" value={form.name} onChange={handleChange} placeholder="RASHMI DEVI" {...{ inputStyle, focusStyle }} />
            </div>
            <Field label="Date of Birth" name="dob" value={form.dob} onChange={handleChange} placeholder="17/06/2025" {...{ inputStyle, focusStyle }} />
            <Field label="Birth Place" name="birthPlace" value={form.birthPlace} onChange={handleChange} placeholder="ANAND HOSPITAL MEERUT" {...{ inputStyle, focusStyle }} />

            <div className="col-span-2">
              <Field label="Father's Name" name="fatherName" value={form.fatherName} onChange={handleChange} placeholder="ANOOP KUMAR" {...{ inputStyle, focusStyle }} />
            </div>
            <div className="col-span-2">
              <Field label="Mother's Name" name="motherName" value={form.motherName} onChange={handleChange} placeholder="MANJU DEVI" {...{ inputStyle, focusStyle }} />
            </div>

            <Field label="Registration Date" name="registrationDate" value={form.registrationDate} onChange={handleChange} placeholder="30/03/2026" {...{ inputStyle, focusStyle }} />
            <Field label="Issued Date" name="issuedDate" value={form.issuedDate} onChange={handleChange} placeholder="30/03/2026" {...{ inputStyle, focusStyle }} />

            <div className="col-span-4">
              <Field label="Place / District" name="placeDistrict" value={form.placeDistrict} onChange={handleChange}
                placeholder="INDALPUR MOHIUDDINPUR BANDA SHAHJAHANPUR UTTAR PRADESH 242042"
                isTextArea rows={2} {...{ inputStyle, focusStyle }} />
            </div>

            <div className="col-span-2">
              <Field label="Registrar Name" name="registrarName" value={form.registrarName} onChange={handleChange} placeholder="PANKAJ KUMAR SRIVASTAVA" {...{ inputStyle, focusStyle }} />
            </div>
            <Field label="Signing Code" name="signingCode" value={form.signingCode} onChange={handleChange} placeholder="57271951" {...{ inputStyle, focusStyle }} />
            <Field label="Signed On (Date)" name="signedOn" value={form.signedOn} onChange={handleChange} placeholder="30/03/2026" {...{ inputStyle, focusStyle }} />

          </div>
        </div>

        {/* ── Live Preview ── */}
        <div className="w-full bg-black/5 p-8 flex flex-col items-center">
          <div className="rounded-xl border shadow-sm p-4 bg-white w-full max-w-[660px]" style={{ borderColor: border }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: textMuted }}>Live Preview</h2>
              <span className="text-[10px]" style={{ color: textMuted }}>Real-time · A4 format · hover to get coordinates</span>
            </div>

            {/* Scaled preview container */}
            <div style={{ width: `${CANVAS_W * SCALE}px`, height: `${CANVAS_H * SCALE}px`, overflow: 'hidden' }}>
              <div
                ref={previewRef}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / SCALE;
                  const y = (e.clientY - rect.top) / SCALE;
                  setCoords({
                    x: Math.round(x), y: Math.round(y),
                    pctX: ((x / CANVAS_W) * 100).toFixed(1),
                    pctY: ((y / CANVAS_H) * 100).toFixed(1),
                    show: true,
                  });
                }}
                onMouseLeave={() => setCoords(p => ({ ...p, show: false }))}
                onClick={() => {
                  if (coords.show)
                    console.log(`top="${coords.pctY}%" left="${coords.pctX}%" | pixel (${coords.x}, ${coords.y})`);
                }}
                style={{
                  position: 'relative',
                  width: `${CANVAS_W}px`,
                  height: `${CANVAS_H}px`,
                  transformOrigin: 'top left',
                  transform: `scale(${SCALE})`,
                  cursor: 'crosshair',
                  backgroundColor: '#fff',
                }}
              >
                {/* Coordinate tooltip */}
                {coords.show && (
                  <div style={{
                    position: 'fixed', top: 10, right: 10,
                    backgroundColor: 'rgba(0,0,0,0.85)', color: '#00ff88',
                    padding: '8px 14px', borderRadius: 8, fontSize: 13,
                    fontFamily: 'monospace', zIndex: 9999, pointerEvents: 'none', lineHeight: 1.6,
                  }}>
                    <div>📍 top: <strong>{coords.pctY}%</strong> &nbsp; left: <strong>{coords.pctX}%</strong></div>
                    <div style={{ color: '#aaa', fontSize: 11 }}>pixel: ({coords.x}, {coords.y}) — click to log</div>
                  </div>
                )}

                {/* ── Background Template ── */}
                <img
                  src={birthCertTemplate}
                  alt="Birth Certificate Template"
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'block' }}
                  crossOrigin="anonymous"
                />

                {/* ════════════════════════════════════════════════════════
                     OVERLAY TEXT — positions tuned to the template
                     Use hover coordinates to fine-tune after placement
                    ════════════════════════════════════════════════════════ */}

                {/* S.No */}
                {form.sNo && (
                  <OT top={`${POSITIONS.sNo.top}%`} left={`${POSITIONS.sNo.left}%`} width={`${POSITIONS.sNo.width}%`} fontSize={POSITIONS.sNo.fontSize}>
                    {form.sNo}
                  </OT>
                )}

                {/* Form No — TOP-LEFT */}
                {form.formNo && (
                  <OT top={`${POSITIONS.formNo1.top}%`} left={`${POSITIONS.formNo1.left}%`} width={`${POSITIONS.formNo1.width}%`} fontSize={POSITIONS.formNo1.fontSize}>
                    {form.formNo}
                  </OT>
                )}

                {/* Form No — TOP-RIGHT */}
                {form.formNo && (
                  <OT top={`${POSITIONS.formNo2.top}%`} left={`${POSITIONS.formNo2.left}%`} width={`${POSITIONS.formNo2.width}%`} fontSize={POSITIONS.formNo2.fontSize}>
                    {form.formNo}
                  </OT>
                )}

                {/* Name */}
                {form.name && (
                  <OT top={`${POSITIONS.name.top}%`} left={`${POSITIONS.name.left}%`} width={`${POSITIONS.name.width}%`} fontSize={POSITIONS.name.fontSize}>
                    {form.name}
                  </OT>
                )}

                {/* Sex */}
                {form.sex && form.sex !== 'Select' && (
                  <OT top={`${POSITIONS.sex.top}%`} left={`${POSITIONS.sex.left}%`} width={`${POSITIONS.sex.width}%`} fontSize={POSITIONS.sex.fontSize}>
                    {form.sex}
                  </OT>
                )}

                {/* Date of Birth & Place */}
                {(form.dob || form.birthPlace) && (
                  <OT top={`${POSITIONS.dobPlace.top}%`} left={`${POSITIONS.dobPlace.left}%`} width={`${POSITIONS.dobPlace.width}%`} fontSize={POSITIONS.dobPlace.fontSize}>
                    {[form.dob, form.birthPlace].filter(Boolean).join(', ')}
                  </OT>
                )}

                {/* Father Name */}
                {form.fatherName && (
                  <OT top={`${POSITIONS.fatherName.top}%`} left={`${POSITIONS.fatherName.left}%`} width={`${POSITIONS.fatherName.width}%`} fontSize={POSITIONS.fatherName.fontSize}>
                    {form.fatherName}
                  </OT>
                )}

                {/* Mother Name */}
                {form.motherName && (
                  <OT top={`${POSITIONS.motherName.top}%`} left={`${POSITIONS.motherName.left}%`} width={`${POSITIONS.motherName.width}%`} fontSize={POSITIONS.motherName.fontSize}>
                    {form.motherName}
                  </OT>
                )}

                {/* Registration No */}
                {form.registrationNo && (
                  <OT top={`${POSITIONS.registrationNo.top}%`} left={`${POSITIONS.registrationNo.left}%`} width={`${POSITIONS.registrationNo.width}%`} fontSize={POSITIONS.registrationNo.fontSize}>
                    {form.registrationNo}
                  </OT>
                )}

                {/* Date of Registration */}
                {form.registrationDate && (
                  <OT top={`${POSITIONS.registrationDate.top}%`} left={`${POSITIONS.registrationDate.left}%`} width={`${POSITIONS.registrationDate.width}%`} fontSize={POSITIONS.registrationDate.fontSize}>
                    {form.registrationDate}
                  </OT>
                )}

                {/* Issued Date */}
                {form.issuedDate && (
                  <OT top={`${POSITIONS.issuedDate.top}%`} left={`${POSITIONS.issuedDate.left}%`} width={`${POSITIONS.issuedDate.width}%`} fontSize={POSITIONS.issuedDate.fontSize} fontWeight="bold">
                    {form.issuedDate}
                  </OT>
                )}

                {/* Place / District (can be 2 lines) */}
                {form.placeDistrict && (
                  <OT top={`${POSITIONS.placeDistrict.top}%`} left={`${POSITIONS.placeDistrict.left}%`} width={`${POSITIONS.placeDistrict.width}%`} fontSize={POSITIONS.placeDistrict.fontSize} wrap>
                    {form.placeDistrict}
                  </OT>
                )}

                {/* Registrar name — centered within its zone */}
                {form.registrarName && (
                  <OT top={`${POSITIONS.registrarName.top}%`} left={`${POSITIONS.registrarName.left}%`} width={`${POSITIONS.registrarName.width}%`} fontSize={POSITIONS.registrarName.fontSize} textAlign="center">
                    {form.registrarName}
                  </OT>
                )}

                {/* Signed On date */}
                {form.signedOn && (
                  <OT top={`${POSITIONS.signedOn.top}%`} left={`${POSITIONS.signedOn.left}%`} width={`${POSITIONS.signedOn.width}%`} fontSize={POSITIONS.signedOn.fontSize}>
                    {form.signedOn}
                  </OT>
                )}

                {/* Signing Code */}
                {form.signingCode && (
                  <OT top={`${POSITIONS.signingCode.top}%`} left={`${POSITIONS.signingCode.left}%`} width={`${POSITIONS.signingCode.width}%`} fontSize={POSITIONS.signingCode.fontSize}>
                    {form.signingCode}
                  </OT>
                )}

                {/* QR Code */}
                {qrDataURL && (
                  <div style={{
                    position: 'absolute',
                    top: `${POSITIONS.qr.top}%`,
                    left: `${POSITIONS.qr.left}%`,
                    width: `${QR_SIZE}px`,
                    height: `${QR_SIZE}px`,
                    zIndex: 3,
                  }}>
                    <img
                      src={qrDataURL}
                      alt="QR Code"
                      style={{ width: '100%', height: '100%', display: 'block' }}
                      crossOrigin="anonymous"
                    />
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};

export default CreateBirthCertificatePage;
