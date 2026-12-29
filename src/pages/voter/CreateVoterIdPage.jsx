import React, { useState, useRef } from 'react';
import { FileText, ArrowLeft, Moon, Sun, Upload, Languages, Loader2, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import voterTemplateImg from './templates/votersample.png';

// Isolated Google Input Tools translation specifically for Voter ID
const transliterateToHindi = async (text, signal) => {
  if (!text || !text.trim()) return '';
  try {
    const response = await fetch(
      `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=demopage`,
      { signal }
    );
    const data = await response.json();
    if (data[0] === 'SUCCESS' && data[1] && data[1].length > 0) {
      const translatedWords = data[1].map(segment => {
        const originalText = segment[0];
        if (/^[\d\W]+$/.test(originalText)) return originalText;
        if (segment[1] && segment[1].length > 0) return segment[1][0];
        return originalText;
      });
      let finalString = translatedWords.join('');
      const hindiToEnglishMap = { '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9' };
      return finalString.replace(/[०-९]/g, match => hindiToEnglishMap[match]);
    }
  } catch (error) {
    if (error.name === 'AbortError') return null;
    console.error('Transliteration error:', error);
  }
  return text;
};

// Overlay Helpers
const OverlayText = ({ top, left, width, height, children, fontSize = 13, fontWeight = 'normal', fontFamily = 'tahoma', debugColor = 'transparent' }) => (
  <div
    style={{
      position: 'absolute', top, left, width, height,
      backgroundColor: debugColor, display: 'flex', alignItems: 'flex-start',
      padding: '0', fontSize: `${fontSize}px`, fontWeight, fontFamily, color: 'black',
      lineHeight: 1.2, overflow: 'visible', zIndex: 2,
    }}
  >
    {children}
  </div>
);

const OverlayPhoto = ({ top, left, width, height, src }) => (
  <div
    style={{
      position: 'absolute',
      top, left, width, height,
      backgroundColor: 'transparent',
      zIndex: 2,
      overflow: 'hidden',
    }}
  >
    {src && (
      <img
        src={src}
        alt="User"
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        crossOrigin="anonymous"
      />
    )}
  </div>
);

// Reusable Input Component
const InputField = ({ label, name, value, onChange, placeholder, type = 'text', isTextArea = false, rows = 3, onTranslate, isTranslatingField, d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg }) => (
  <div className="flex flex-col gap-1.5 w-full">
    <label className="text-[11px] font-bold uppercase tracking-wider ml-1" style={{ color: textMuted }}>{label}</label>
    <div className="relative flex items-start w-full">
      {isTextArea ? (
        <textarea
          name={name} value={value} onChange={onChange} placeholder={placeholder} rows={rows}
          className={`w-full rounded-lg py-3 text-[14px] border outline-none transition-colors ${onTranslate ? 'pl-3.5 pr-11' : 'px-3.5'}`}
          style={{ ...inputStyle, resize: 'vertical' }}
          onFocus={e => Object.assign(e.target.style, focusStyle)}
          onBlur={e => Object.assign(e.target.style, { borderColor: inputStyle.borderColor, boxShadow: 'none' })}
        />
      ) : (
        <input
          type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
          className={`w-full rounded-lg py-3 text-[14px] border outline-none transition-colors ${onTranslate ? 'pl-3.5 pr-11' : 'px-3.5'}`}
          style={inputStyle}
          onFocus={e => Object.assign(e.target.style, focusStyle)}
          onBlur={e => Object.assign(e.target.style, { borderColor: inputStyle.borderColor, boxShadow: 'none' })}
        />
      )}
      {onTranslate && (
        <button
          onClick={onTranslate}
          disabled={isTranslatingField}
          title="Translate to Hindi"
          className="absolute right-2 top-2 p-1.5 rounded-md text-white transition-all hover:scale-105 disabled:opacity-50"
          style={{ backgroundColor: buttonBg }}
        >
          {isTranslatingField ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
        </button>
      )}
    </div>
  </div>
);


const CreateVoterIdPage = ({ onNavigate, darkMode, setDarkMode }) => {
  const d = darkMode;
  // Elegant Glassmorphism Palette
  const bg = d ? 'linear-gradient(135deg, #1c1917 0%, #292524 100%)' : 'linear-gradient(135deg, #f5f5dc 0%, #e8e8cc 100%)'; // Beige
  const sidebarBg = d ? 'rgba(28, 25, 23, 0.65)' : 'rgba(245, 245, 220, 0.65)';
  const cardBg = d ? 'rgba(41, 37, 36, 0.75)' : 'rgba(255, 255, 255, 0.5)';
  const headerBg = d ? 'rgba(28, 25, 23, 0.75)' : 'rgba(245, 245, 220, 0.75)';
  const border = d ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
  const inputBg = d ? 'rgba(28, 25, 23, 0.5)' : 'rgba(255, 255, 255, 0.6)';
  const inputBorder = d ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)';
  const textPrimary = d ? '#f5f5f4' : '#1c1917';
  const textMuted = d ? '#a8a29e' : '#57534e';
  const textLabel = d ? '#d6d3d1' : '#44403c';
  const accentGreen = '#1e3a8a'; // Elegant Navy Blue
  const accentLight = d ? 'rgba(30, 58, 138, 0.2)' : 'rgba(30, 58, 138, 0.1)';
  const accentBorder = d ? 'rgba(30, 58, 138, 0.4)' : 'rgba(30, 58, 138, 0.2)';
  const accentText = d ? '#93c5fd' : '#1e3a8a';
  const buttonBg = d ? 'rgba(30, 58, 138, 0.75)' : 'rgba(30, 58, 138, 0.85)';

  const inputStyle = { backgroundColor: inputBg, borderColor: inputBorder, color: textPrimary, backdropFilter: 'blur(8px)' };
  const focusStyle = { borderColor: accentGreen, boxShadow: `0 0 0 3px ${accentLight}` };
  const buttonStyle = {
    backgroundColor: buttonBg,
    backdropFilter: 'blur(8px)',
    border: `1px solid ${d ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
    color: '#ffffff',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
  };

  const [formData, setFormData] = useState({
    epicNo: '',
    serialNo: '',
    name: '', nameLocal: '',
    relationType: 'Father\'s Name',
    relationName: '', relationNameLocal: '',
    gender: 'GENDER',
    dob: '',
    address: '', addressLocal: '',
    electoralOfficer: '', electoralOfficerLocal: '',
    assemblyConst: '', assemblyConstLocal: '',
    partNoName: '', partNoNameLocal: '',
    pollingStation: '', pollingStationLocal: '',
    photo: null, photoBW: null
  });

  const [translatingField, setTranslatingField] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0, pctX: '0', pctY: '0', show: false });
  const previewRef = useRef(null);
  const abortControllerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Download as PDF (A4)
  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      if (!previewRef.current) return;

      const element = previewRef.current;
      const originalTransform = element.style.transform;
      // Temporarily remove scale transform for a pristine 1:1 capture
      element.style.transform = 'none';

      const canvas = await html2canvas(element, {
        scale: 4, // 4x scale provides ~500+ DPI for extremely high print quality
        useCORS: true,
        backgroundColor: '#ffffff', // Use white background for JPEG
      });

      // Restore transform
      element.style.transform = originalTransform;

      // Create A4 canvas at 500 DPI for ultra print quality
      const A4_W = 4135;
      const A4_H = 5845;
      const a4Canvas = document.createElement('canvas');
      a4Canvas.width = A4_W;
      a4Canvas.height = A4_H;
      const ctx = a4Canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, A4_W, A4_H);
      ctx.drawImage(canvas, 0, 0, A4_W, A4_H);

      // Use high quality JPEG to maintain crispness
      const imgData = a4Canvas.toDataURL('image/jpeg', 1.0);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      // Add JPEG with FAST compression
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      // Save with candidate name + voter id format
      const fileName = formData.name ? `${formData.name.trim()}_Voter_ID.pdf` : 'Candidate_Voter_ID.pdf';
      pdf.save(fileName);

    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    // Auto-fill logic for Electoral Officer -> Assembly Constituency
    if (name === 'electoralOfficer') {
      newFormData.assemblyConst = value;
    }
    if (name === 'electoralOfficerLocal') {
      newFormData.assemblyConstLocal = value;
    }

    setFormData(newFormData);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result;
        setFormData(prev => ({ ...prev, photo: result }));

        // Generate true Black and White version for PDF
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);

          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          for (let i = 0; i < data.length; i += 4) {
            const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
            data[i] = avg; data[i + 1] = avg; data[i + 2] = avg;
          }
          ctx.putImageData(imgData, 0, 0);
          setFormData(prev => ({ ...prev, photoBW: canvas.toDataURL('image/png') }));
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTranslateSingle = async (sourceKey, targetKey) => {
    if (!formData[sourceKey]) return;
    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setTranslatingField(targetKey);
    try {
      const translated = await transliterateToHindi(formData[sourceKey], signal);
      if (translated) {
        setFormData(prev => {
          const newData = { ...prev, [targetKey]: translated };
          // Auto-sync for the translated field
          if (targetKey === 'electoralOfficerLocal') {
            newData.assemblyConstLocal = translated;
          }
          return newData;
        });
      }
    } catch (error) {
      console.error('Translation failed', error);
    } finally {
      setTranslatingField(null);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden transition-colors duration-300" style={{ backgroundColor: bg }}>

      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col border-r transition-colors" style={{ backgroundColor: sidebarBg, borderColor: border }}>
        <div className="h-16 flex items-center px-4 border-b transition-colors" style={{ borderColor: border }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mr-2.5" style={{ backgroundColor: accentGreen }}>
            <FileText className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <div className="text-[11px] font-black tracking-tight leading-none" style={{ color: textPrimary }}>MAHADEV PRINTS</div>
            <div className="text-[8px] tracking-widest uppercase mt-0.5" style={{ color: textMuted }}>Voter ID Gen</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          <div className="text-[9px] font-bold uppercase tracking-widest px-2 mb-1" style={{ color: textMuted }}>Services</div>
          <button
            onClick={() => onNavigate('create_voter')}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full text-left transition-colors"
            style={{ backgroundColor: d ? '#1a2410' : '#ecfccb', color: d ? '#a3d43a' : '#4d7c0f' }}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-bold">Create Voter ID</span>
          </button>
          <button
            onClick={() => onNavigate('generated_voter')}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full text-left transition-colors"
            style={{ color: textMuted }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = d ? '#2e3330' : '#e5e7eb'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-medium">Generated Voter ID</span>
          </button>
        </nav>

        <div className="px-3 pb-5 flex flex-col gap-2">
          <button
            onClick={() => setDarkMode(!d)}
            className="w-full flex items-center gap-2 text-[11px] px-2 py-2 rounded-lg transition-colors"
            style={{ color: textMuted, backgroundColor: d ? '#2e3330' : '#e5e7eb' }}
          >
            {d ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {d ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button
            onClick={() => onNavigate('home')}
            className="w-full flex items-center gap-2 text-[11px] px-2 py-2 rounded-lg transition-colors"
            style={{ color: textMuted }}
            onMouseEnter={e => e.currentTarget.style.color = accentGreen}
            onMouseLeave={e => e.currentTarget.style.color = textMuted}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-black/5">

        {/* Top Column: Form (Landscape) */}
        <div className="w-full border-b" style={{ backgroundColor: cardBg, borderColor: border }}>

          <div className="p-4 border-b sticky top-0 z-10 flex justify-between items-center bg-opacity-95 backdrop-blur" style={{ backgroundColor: cardBg, borderColor: border }}>
            <div>
              <h1 className="text-lg font-black tracking-tight" style={{ color: textPrimary }}>Voter ID Details</h1>
              <p className="text-[11px] mt-0.5" style={{ color: textMuted }}>Click the translate button inside any Hindi field to convert.</p>
            </div>

            <button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-white text-xs font-bold hover:scale-[1.02] disabled:opacity-50"
              style={buttonStyle}
            >
              {isDownloading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Downloading...</>
              ) : (
                <><Download className="w-4 h-4" /> Download PDF</>
              )}
            </button>
          </div>

          <div className="p-6">

            {/* Grid Layout for Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-6">

              {/* Basic Details */}
              <div className="col-span-1 md:col-span-3 flex items-center gap-2 pb-1 border-b" style={{ borderColor: border }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentGreen }}></span>
                <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: textPrimary }}>Basic Details</h3>
              </div>

              <InputField label="Epic No" name="epicNo" value={formData.epicNo} onChange={handleChange} placeholder="e.g. XPD9640475" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
              <InputField label="Serial No" name="serialNo" value={formData.serialNo} onChange={handleChange} placeholder="e.g. 238" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-[11px] font-bold uppercase tracking-wider ml-1" style={{ color: textMuted }}>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="w-full rounded-lg px-3.5 py-3 text-[14px] border outline-none" style={inputStyle}>
                  <option value="GENDER">Select</option>
                  <option value="Male">Male / पुरुष</option>
                  <option value="Female">Female / महिला</option>
                  <option value="Transgender">Transgender / ट्रांसजेंडर</option>
                </select>
              </div>

              <InputField label="Name (English)" name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
              <InputField label="Name (Hindi)" name="nameLocal" value={formData.nameLocal} onChange={handleChange} placeholder="नाम" onTranslate={() => handleTranslateSingle('name', 'nameLocal')} isTranslatingField={translatingField === 'nameLocal'} {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
              <InputField label="Date of Birth" name="dob" value={formData.dob} onChange={handleChange} placeholder="e.g. 08-02-1993" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-[11px] font-bold uppercase tracking-wider ml-1" style={{ color: textMuted }}>Relation Type</label>
                <select name="relationType" value={formData.relationType} onChange={handleChange} className="w-full rounded-lg px-3.5 py-3 text-[14px] border outline-none" style={inputStyle}>
                  <option value="Father's Name">Father's Name</option>
                  <option value="Husband's Name">Husband's Name</option>
                </select>
              </div>
              <InputField label="Relation Name (EN)" name="relationName" value={formData.relationName} onChange={handleChange} placeholder="Name" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
              <InputField label="Relation Name (HI)" name="relationNameLocal" value={formData.relationNameLocal} onChange={handleChange} placeholder="नाम" onTranslate={() => handleTranslateSingle('relationName', 'relationNameLocal')} isTranslatingField={translatingField === 'relationNameLocal'} {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />

              {/* Address */}
              <div className="col-span-1 md:col-span-3 flex items-center gap-2 pb-1 border-b mt-2" style={{ borderColor: border }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentGreen }}></span>
                <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: textPrimary }}>Address</h3>
              </div>

              <div className="col-span-1 md:col-span-3">
                <InputField label="Address (English)" name="address" isTextArea={true} rows={3} value={formData.address} onChange={handleChange} placeholder="Full Address" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
              </div>
              <div className="col-span-1 md:col-span-3">
                <InputField label="Address (Hindi)" name="addressLocal" isTextArea={true} rows={3} value={formData.addressLocal} onChange={handleChange} placeholder="पता" onTranslate={() => handleTranslateSingle('address', 'addressLocal')} isTranslatingField={translatingField === 'addressLocal'} {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
              </div>

              {/* Electoral Details */}
              <div className="col-span-1 md:col-span-3 flex items-center gap-2 pb-1 border-b mt-2" style={{ borderColor: border }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentGreen }}></span>
                <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: textPrimary }}>Electoral Details (Auto-Syncs)</h3>
              </div>

              <div className="col-span-1 md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                <InputField label="Electoral Officer (EN)" name="electoralOfficer" value={formData.electoralOfficer} onChange={handleChange} placeholder="e.g. 55 - Sahibabad" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
                <InputField label="Electoral Officer (HI)" name="electoralOfficerLocal" value={formData.electoralOfficerLocal} onChange={handleChange} placeholder="अनुवाद" onTranslate={() => handleTranslateSingle('electoralOfficer', 'electoralOfficerLocal')} isTranslatingField={translatingField === 'electoralOfficerLocal'} {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />

                <InputField label="Assembly Const. (EN)" name="assemblyConst" value={formData.assemblyConst} onChange={handleChange} placeholder="Auto-fills from above" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
                <InputField label="Assembly Const. (HI)" name="assemblyConstLocal" value={formData.assemblyConstLocal} onChange={handleChange} placeholder="Auto-fills from above" onTranslate={() => handleTranslateSingle('assemblyConst', 'assemblyConstLocal')} isTranslatingField={translatingField === 'assemblyConstLocal'} {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />

                <InputField label="Part No. & Name (EN)" name="partNoName" value={formData.partNoName} onChange={handleChange} placeholder="e.g. 455-RAM KAUR..." {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
                <InputField label="Part No. & Name (HI)" name="partNoNameLocal" value={formData.partNoNameLocal} onChange={handleChange} placeholder="अनुवाद" onTranslate={() => handleTranslateSingle('partNoName', 'partNoNameLocal')} isTranslatingField={translatingField === 'partNoNameLocal'} {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />

                <InputField label="Polling Station (EN)" name="pollingStation" value={formData.pollingStation} onChange={handleChange} placeholder="Polling Address" {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
                <InputField label="Polling Station (HI)" name="pollingStationLocal" value={formData.pollingStationLocal} onChange={handleChange} placeholder="अनुवाद" onTranslate={() => handleTranslateSingle('pollingStation', 'pollingStationLocal')} isTranslatingField={translatingField === 'pollingStationLocal'} {...{ d, inputStyle, focusStyle, textPrimary, textMuted, buttonBg, border }} />
              </div>

              {/* Photo Upload */}
              <div className="col-span-1 md:col-span-3 flex items-center gap-2 pb-1 border-b mt-2" style={{ borderColor: border }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentGreen }}></span>
                <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: textPrimary }}>Photo</h3>
              </div>

              <div className="col-span-1 md:col-span-3">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-2xl p-6 flex items-center justify-center cursor-pointer transition-colors"
                  style={{ borderColor: border, backgroundColor: bg }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = accentGreen}
                  onMouseLeave={e => e.currentTarget.style.borderColor = border}
                >
                  {formData.photo ? (
                    <img src={formData.photo} alt="Uploaded" className="h-16 w-14 object-cover rounded shadow-sm border border-black/10 mr-4" />
                  ) : (
                    <div className="w-10 h-10 rounded-full flex items-center justify-center mr-4 shrink-0" style={{ backgroundColor: d ? '#2e3330' : '#d1d5db' }}>
                      <Upload className="w-4 h-4" style={{ color: textPrimary }} />
                    </div>
                  )}
                  <div className="flex flex-col text-left">
                    <span className="text-sm font-bold" style={{ color: textPrimary }}>Upload Candidate Photo</span>
                    <span className="text-xs mt-0.5" style={{ color: textMuted }}>Click to browse or drop an image</span>
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Bottom Column: Live Preview Area */}
        <div className="w-full bg-black/5 relative p-8 flex flex-col items-center">
          <div className="rounded-xl border shadow-sm p-4 transition-colors bg-white w-full max-w-[620px]" style={{ borderColor: border }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: textMuted }}>Live Preview</h2>
              <span className="text-[10px]" style={{ color: textMuted }}>Real-time · A4 format</span>
            </div>

            {/* ─── THE PREVIEW: Template image with overlaid text ─── */}
            <div style={{ width: '586px', height: '830px', overflow: 'hidden' }}>
              <div
                ref={previewRef}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const scale = 0.52;
                  const x = (e.clientX - rect.left) / scale;
                  const y = (e.clientY - rect.top) / scale;
                  const pctX = ((x / 1128) * 100).toFixed(1);
                  const pctY = ((y / 1595) * 100).toFixed(1);
                  setCoords({ x: Math.round(x), y: Math.round(y), pctX, pctY, show: true });
                }}
                onMouseLeave={() => setCoords(prev => ({ ...prev, show: false }))}
                onClick={() => {
                  if (coords.show) {
                    console.log(`Position: top="${coords.pctY}%" left="${coords.pctX}%" | pixel: (${coords.x}, ${coords.y})`);
                  }
                }}
                style={{
                  position: 'relative',
                  width: '1128px',
                  height: '1595px',
                  transformOrigin: 'top left',
                  transform: 'scale(0.52)',
                  cursor: 'crosshair',
                }}
              >
                {/* Coordinate tooltip */}
                {coords.show && (
                  <div style={{
                    position: 'fixed',
                    top: 10,
                    right: 10,
                    backgroundColor: 'rgba(0,0,0,0.85)',
                    color: '#00ff88',
                    padding: '8px 14px',
                    borderRadius: 8,
                    fontSize: 13,
                    fontFamily: 'monospace',
                    zIndex: 9999,
                    pointerEvents: 'none',
                    lineHeight: 1.6,
                  }}>
                    <div>📍 top: <strong>{coords.pctY}%</strong> &nbsp; left: <strong>{coords.pctX}%</strong></div>
                    <div style={{ color: '#aaa', fontSize: 11 }}>pixel: ({coords.x}, {coords.y}) — click to log</div>
                  </div>
                )}

                {/* Background template image */}
                <img
                  src={voterTemplateImg}
                  alt="Voter Template"
                  style={{ width: '1128px', height: '1595px', display: 'block' }}
                  crossOrigin="anonymous"
                />

                {/* ============================================= */}
                {/* FRONT CARD — TOP LEFT */}
                {/* ============================================= */}

                {/* Front card — Epic No (top left corner) */}
                <OverlayText top="16.4%" left="7.5%" width="20%" height="1.3%" fontSize={14} fontWeight="bold" debugColor="transparent" fontFamily='tahoma'>
                  {formData.epicNo}
                </OverlayText>

                {/* Front card — Name Hindi */}
                {formData.nameLocal && (
                  <OverlayText top="18.4%" left="18.2%" width="25%" height="1.3%" fontWeight="bold" fontSize={12} debugColor="transparent">
                    नाम: {formData.nameLocal}
                  </OverlayText>
                )}

                {/* Front card — Name English */}
                {formData.name && (
                  <OverlayText top="19.5%" left="18.1%" width="25%" height="1.3%" fontWeight="bold" fontSize={11.2} debugColor="transparent">
                    Name: {formData.name}
                  </OverlayText>
                )}

                {/* Front card — Relation Name Hindi */}
                {formData.relationNameLocal && (
                  <OverlayText top="21%" left="18.1%" width="25%" height="1.3%" fontSize={12} debugColor="transparent" fontWeight="bold">
                    {formData.relationType === "Husband's Name" ? "पति का नाम: " : "पिता का नाम: "}{formData.relationNameLocal}
                  </OverlayText>
                )}

                {/* Front card — Relation Name English */}
                {formData.relationName && (
                  <OverlayText top="22.2%" left="18.1%" width="25%" height="1.3%" fontSize={11.5} fontWeight="bold" debugColor="transparent">
                    {formData.relationType}: {formData.relationName}
                  </OverlayText>
                )}

                {/* Front card — Gender */}
                <OverlayText top="23.4%" left="18.1%" width="25%" height="1.3%" fontSize={12} debugColor="transparent">
                  लिंग / Gender: {formData.gender === 'Male' ? 'पुरुष / Male' : formData.gender === 'Female' ? 'महिला / Female' : formData.gender === 'Transgender' ? 'ट्रांसजेंडर / Transgender' : ''}
                </OverlayText>

                {/* Front card — DOB / Age */}
                <OverlayText top="24.7%" left="18.1%" width="25%" height="3%" fontSize={12} debugColor="transparent">
                  <div style={{ lineHeight: 1.5 }}>
                    <span>जन्म तिथि / आयु:</span><br />
                    Date of Birth / Age: {formData.dob}
                  </div>
                </OverlayText>

                {/* Front card — Main Color Photo */}
                <OverlayPhoto
                  top="18.2%"
                  left="7%"
                  width="10.1%"
                  height="9.7%"

                  src={formData.photo}
                />

                {/* Front card — Small BW Photo */}
                <OverlayPhoto
                  top="16.2%"
                  left="40.7%"
                  width="3.4%"
                  height="3%"
                  src={formData.photoBW}
                />

                {/* Front card — Small Epic No (90deg rotated, right of small photo) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '19%',
                    left: '44%',
                    transform: 'rotate(-90deg)',
                    transformOrigin: 'left top',
                    fontSize: '6.9px',
                    fontFamily: 'tahoma',
                    color: 'black',
                    zIndex: 2,
                    whiteSpace: 'nowrap',
                    backgroundColor: 'transparent',
                  }}
                >
                  {formData.epicNo}
                </div>

                {/* ============================================= */}
                {/* BACK CARD — TOP RIGHT */}
                {/* ============================================= */}

                {/* Back card — Address Block */}
                <OverlayText top="12.2%" left="70.2%" width="25%" height="16%" debugColor="transparent">
                  <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '16px' }}>
                      {formData.addressLocal && (
                        <div style={{ fontSize: '14px', fontWeight: 'bold', lineHeight: 1.05, wordWrap: 'break-word' }}>
                          पता: {formData.addressLocal}
                        </div>
                      )}
                      {formData.address && (
                        <div style={{ fontSize: '13px', fontWeight: 'bold', lineHeight: 1.1, wordWrap: 'break-word' }}>
                          Address: {formData.address}
                        </div>
                      )}
                    </div>
                  </div>
                </OverlayText>

                {/* Back card — Electoral Block */}
                <OverlayText top="20.3%" left="70.2%" width="25%" height="16%" debugColor="transparent">
                  <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '8px' }}>
                      {formData.electoralOfficerLocal && (
                        <div style={{ fontSize: '14px', fontWeight: 'bold', lineHeight: 1.1 }}>
                          निवाचक रजिस्ट्रीकरण अधिकारी, {formData.electoralOfficerLocal}
                        </div>
                      )}
                      {formData.electoralOfficer && (
                        <div style={{ fontSize: '13px', fontWeight: 'bold', lineHeight: 1.1 }}>
                          Electoral Registration Officer, {formData.electoralOfficer}
                        </div>
                      )}
                    </div>
                  </div>
                </OverlayText>

                {/* Back card — Download Date Block */}
                <OverlayText top="24.6%" left="70.2%" width="25%" height="16%" debugColor="transparent">
                  <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>
                    <div style={{ fontSize: '13px', fontWeight: 'bold' }}>
                      Download Date : {`${String(new Date().getDate()).padStart(2, '0')}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${new Date().getFullYear()}`}
                    </div>
                  </div>
                </OverlayText>

                {/* Back card — Epic Number */}
                <OverlayText top="25.2%" left="58.4%" width="15%" height="1.3%" fontSize={13} fontWeight="bold">
                  {formData.epicNo}
                </OverlayText>

                {/* ============================================= */}
                {/* BOTTOM-LEFT CARD (Below QR Code) */}
                {/* ============================================= */}


                {/* ============================================= */}
                {/* BOTTOM-RIGHT CARD — Electoral Details */}
                {/* ============================================= */}

                {/* Bottom-right — Epic No */}
                <OverlayText top="37.3%" left="61.3%" width="35%" height="1.8%" fontSize={17} fontWeight='bold'>
                  {formData.epicNo}
                </OverlayText>

                {/* Bottom-right — Serial No */}
                <OverlayText top="39.7%" left="61.3%" width="35%" height="1.8%" fontSize={17} fontWeight='bold'>
                  {formData.serialNo}
                </OverlayText>

                {/* Bottom-right — Assembly Constituency Hindi */}
                {formData.assemblyConstLocal && (
                  <OverlayText top="42.1%" left="61.3%" width="35%" height="1.8%" fontSize={17} fontWeight='bold'>
                    {formData.assemblyConstLocal}
                  </OverlayText>
                )}

                {/* Bottom-right — Assembly Constituency English */}
                {formData.assemblyConst && (
                  <OverlayText top="44.1%" left="61.3%" width="35%" height="1.8%" fontSize={17} fontWeight='bold'>
                    {formData.assemblyConst}
                  </OverlayText>
                )}

                {/* Bottom-right — Part No Hindi */}
                {formData.partNoNameLocal && (
                  <OverlayText top="46.7%" left="61.3%" width="35%" height="2%" fontSize={17} fontWeight='bold'>
                    {formData.partNoNameLocal}
                  </OverlayText>
                )}

                {/* Bottom-right — Part No English */}
                {formData.partNoName && (
                  <OverlayText top="48.7%" left="61.3%" width="35%" height="3%" fontSize={17} fontWeight='bold'>
                    {formData.partNoName}
                  </OverlayText>
                )}

                {/* Bottom-right — Polling Station Hindi */}
                {formData.pollingStationLocal && (
                  <OverlayText top="52.8%" left="61.3%" width="35%" height="1.8%" fontSize={17} fontWeight='bold'>
                    <div style={{ lineHeight: 1.3, wordWrap: 'break-word', width: '100%' }}>
                      {formData.pollingStationLocal}
                    </div>
                  </OverlayText>
                )}

                {/* Bottom-right — Polling Station English */}
                {formData.pollingStation && (
                  <OverlayText top="55.0%" left="61.3%" width="35%" height="3%" fontSize={17} fontWeight='bold'>
                    <div style={{ wordWrap: 'break-word', width: '100%' }}>
                      {formData.pollingStation}
                    </div>
                  </OverlayText>
                )}

                {/* Bottom-left — Download Date */}
                <OverlayText top="57.5%" left="6.6%" width="30%" height="1.6%" fontSize={17} debugColor="transparent">
                  Download Date : {`${String(new Date().getDate()).padStart(2, '0')}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${new Date().getFullYear()}`}
                </OverlayText>

              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
};

export default CreateVoterIdPage;
