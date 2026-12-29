import React, { useState, useRef, useEffect } from 'react';
import { FileDown, Loader2, Sparkles } from 'lucide-react';

import jsPDF from 'jspdf';
import birthCertTemplate from './template/BirthCertificate.png';
import StudioShell, { getStudioTheme, SectionHeading } from '../../components/StudioShell';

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
const Field = ({ label, name, value, onChange, placeholder, type = 'text', isSelect = false, isTextArea = false, rows = 2, inputStyle, focusStyle, labelColor }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[10px] font-semibold uppercase tracking-[0.14em] pl-0.5" style={{ color: labelColor }}>{label}</label>
    {isSelect ? (
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl px-3.5 py-2.5 text-[14px] border outline-none transition-all duration-200 cursor-pointer"
        style={inputStyle}
        onFocus={e => Object.assign(e.target.style, focusStyle)}
        onBlur={e => Object.assign(e.target.style, { borderColor: inputStyle.borderColor, boxShadow: 'none' })}
      >
        <option value="Select">Select</option>
        <option value="MALE">MALE</option>
        <option value="FEMALE">FEMALE</option>
        <option value="OTHER">OTHER</option>
      </select>
    ) : isTextArea ? (
      <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} rows={rows}
        className="w-full rounded-xl px-3.5 py-3 text-[14px] border outline-none transition-all duration-200 leading-relaxed"
        style={{ ...inputStyle, resize: 'vertical' }}
        onFocus={e => Object.assign(e.target.style, focusStyle)}
        onBlur={e => Object.assign(e.target.style, { borderColor: inputStyle.borderColor, boxShadow: 'none' })}
      />
    ) : (
      <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full rounded-xl px-3.5 py-2.5 text-[14px] border outline-none transition-all duration-200"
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
  const theme = getStudioTheme(darkMode, 'birth');
  const { d, cardBg, border, textPrimary, textSecondary, textMuted, inputStyle, focusStyle, primaryBtnStyle, accent, previewWell } = theme;
  const fieldProps = { inputStyle, focusStyle, labelColor: textMuted };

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
    <StudioShell
      activePage="create_birth"
      subtitle="Birth Certificate Studio"
      breadcrumb="Create Birth Certificate"
      accentKey="birth"
      darkMode={darkMode}
      setDarkMode={setDarkMode}
      onNavigate={onNavigate}
      headerBadge={
        <span
          className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] px-3 py-1 rounded-full border"
          style={{ backgroundColor: accent.pillBg, borderColor: accent.pillBorder, color: accent.pillText }}
        >
          <Sparkles className="w-3 h-3" />
          Auto QR &middot; A4 Ready
        </span>
      }
      headerActions={
        <button
          type="button"
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-4 py-2 rounded-lg transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          style={primaryBtnStyle}
        >
          {isDownloading
            ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Exporting...</>
            : <><FileDown className="w-3.5 h-3.5" /> Download PDF</>}
        </button>
      }
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-7 flex flex-col gap-7 studio-fade-in">

        {/* Page Intro */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] mb-1.5" style={{ color: textMuted }}>
              03 &middot; Municipal Registration Format
            </p>
            <h1 className="text-[28px] md:text-[32px] font-light leading-tight tracking-tight" style={{ color: textPrimary }}>
              Birth{' '}
              <span
                className="italic"
                style={{ fontFamily: "'Noto Serif', 'Playfair Display', Georgia, serif" }}
              >
                Certificate
              </span>
            </h1>
          </div>
          <p className="inline-flex items-center gap-2 text-[12px] px-3 py-1.5 rounded-full border" style={{ color: textSecondary, borderColor: border, backgroundColor: cardBg }}>
            Verification QR updates automatically from entered details
          </p>
        </div>

        {/* Form Card */}
        <section
          className="rounded-2xl border p-6 md:p-7 backdrop-blur-md transition-colors"
          style={{
            backgroundColor: cardBg,
            borderColor: border,
            boxShadow: d ? '0 10px 40px rgba(0,0,0,0.35)' : '0 8px 32px rgba(15,15,15,0.05)',
          }}
        >
          <div className="flex flex-col gap-7">

            {/* 01 Certificate & Child */}
            <div className="flex flex-col gap-4">
              <SectionHeading index="01" title="Certificate & Child" subtitle="Core registration details" theme={theme} />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Field label="S.No" name="sNo" value={form.sNo} onChange={handleChange} placeholder="10329011682565" {...fieldProps} />
                <Field label="Form No" name="formNo" value={form.formNo} onChange={handleChange} placeholder="5" {...fieldProps} />
                <Field label="Registration No" name="registrationNo" value={form.registrationNo} onChange={handleChange} placeholder="10329011682565" {...fieldProps} />
                <Field label="Sex" name="sex" value={form.sex} onChange={handleChange} isSelect {...fieldProps} />

                <div className="sm:col-span-2">
                  <Field label="Name" name="name" value={form.name} onChange={handleChange} placeholder="RASHMI DEVI" {...fieldProps} />
                </div>
                <Field label="Date of Birth" name="dob" value={form.dob} onChange={handleChange} placeholder="17/06/2025" {...fieldProps} />
                <Field label="Birth Place" name="birthPlace" value={form.birthPlace} onChange={handleChange} placeholder="ANAND HOSPITAL MEERUT" {...fieldProps} />
              </div>
            </div>

            {/* 02 Parents & Location */}
            <div className="flex flex-col gap-4">
              <SectionHeading index="02" title="Parents & Location" subtitle="Family & district" theme={theme} />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <Field label="Father's Name" name="fatherName" value={form.fatherName} onChange={handleChange} placeholder="ANOOP KUMAR" {...fieldProps} />
                </div>
                <div className="sm:col-span-2">
                  <Field label="Mother's Name" name="motherName" value={form.motherName} onChange={handleChange} placeholder="MANJU DEVI" {...fieldProps} />
                </div>

                <div className="sm:col-span-2 lg:col-span-4">
                  <Field label="Place / District" name="placeDistrict" value={form.placeDistrict} onChange={handleChange}
                    placeholder="INDALPUR MOHIUDDINPUR BANDA SHAHJAHANPUR UTTAR PRADESH 242042"
                    isTextArea rows={2} {...fieldProps} />
                </div>
              </div>
            </div>

            {/* 03 Dates & Registrar */}
            <div className="flex flex-col gap-4">
              <SectionHeading index="03" title="Dates & Registrar" subtitle="Official sign-off" theme={theme} />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Field label="Registration Date" name="registrationDate" value={form.registrationDate} onChange={handleChange} placeholder="30/03/2026" {...fieldProps} />
                <Field label="Issued Date" name="issuedDate" value={form.issuedDate} onChange={handleChange} placeholder="30/03/2026" {...fieldProps} />
                <Field label="Signing Code" name="signingCode" value={form.signingCode} onChange={handleChange} placeholder="57271951" {...fieldProps} />
                <Field label="Signed On (Date)" name="signedOn" value={form.signedOn} onChange={handleChange} placeholder="30/03/2026" {...fieldProps} />

                <div className="sm:col-span-2 lg:col-span-4">
                  <Field label="Registrar Name" name="registrarName" value={form.registrarName} onChange={handleChange} placeholder="PANKAJ KUMAR SRIVASTAVA" {...fieldProps} />
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── Live Preview ── */}
        <section
          className="rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: cardBg,
            borderColor: border,
            boxShadow: d ? '0 10px 40px rgba(0,0,0,0.35)' : '0 8px 32px rgba(15,15,15,0.05)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3.5 border-b" style={{ borderColor: border }}>
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent.chip }} />
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: textPrimary }}>Live A4 Preview</h2>
            </div>
            <span className="text-[11px] tabular-nums" style={{ color: textMuted }}>1128 &times; 1595 &middot; Exact print coordinates preserved</span>
          </div>

          <div className="p-6 md:p-10 flex justify-center overflow-x-auto" style={{ backgroundColor: previewWell }}>
            {/* Scaled preview container */}
            <div
              className="shrink-0 rounded-sm"
              style={{
                width: `${CANVAS_W * SCALE}px`,
                height: `${CANVAS_H * SCALE}px`,
                overflow: 'hidden',
                boxShadow: d
                  ? '0 24px 70px rgba(0,0,0,0.72), 0 0 0 1px rgba(255,255,255,0.06)'
                  : '0 20px 60px rgba(15,15,15,0.18), 0 2px 8px rgba(15,15,15,0.08)',
              }}
            >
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
        </section>

      </div>
    </StudioShell>
  );
};

export default CreateBirthCertificatePage;
