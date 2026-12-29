import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ChevronRight, CreditCard, Upload, Download, Loader2, Moon, Sun, Languages } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const RELATIONS = ['Select Relation', 'Son Of', 'Daughter Of', 'Wife Of', 'Husband Of', 'Mother Of', 'Father Of'];
const GENDERS = ['GENDER', 'Male', 'Female', 'Transgender'];
const LANGUAGES = ['SELECT', 'Hindi', 'Bengali', 'Telugu', 'Marathi', 'Tamil', 'Urdu', 'Gujarati', 'Malayalam', 'Kannada', 'Odia', 'Punjabi', 'Assamese'];
const INDIAN_STATES = [
  'Select State',
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

const defaultFormData = {
  aadhaarNo: '',
  vid: '',
  mobileNo: '',
  name: '',
  enrolmentNo: '',
  issueDate: '',
  detailsDate: '',
  relation: 'Select Relation',
  fatherName: '',
  house: '',
  street: '',
  locality: '',
  vtc: '',
  postOffice: '',
  state: '',
  city: '',
  pinCode: '',
  dob: '',
  dobLocal: '',
  gender: '',
  genderLocal: '',
  address: '',
  localLanguage: '',
  nameLocal: '',
  fatherNameLocal: '',
  addressLocal: '',
  photo: null,
  photoPreview: null,
};

const InputField = ({ label, name, value, onChange, placeholder, type = 'text', className = '', inputStyle = {}, labelStyle = {}, onFocus, onBlur, isTextArea = false, rows = 3, onTranslate, isTranslatingField }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    <label className="text-[13px] font-medium" style={labelStyle}>{label}</label>
    <div className="relative flex items-start w-full">
      {isTextArea ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          onFocus={onFocus}
          onBlur={onBlur}
          className={`w-full rounded-lg text-[15px] border outline-none transition-colors ${onTranslate ? 'pl-3.5 pr-11 py-3.5' : 'px-3.5 py-3.5'} resize-none`}
          style={inputStyle}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={onFocus}
          onBlur={onBlur}
          className={`w-full rounded-lg text-[15px] border outline-none transition-colors placeholder-gray-400 ${onTranslate ? 'pl-3.5 pr-11 py-3.5' : 'px-3.5 py-3.5'}`}
          style={inputStyle}
        />
      )}
      {onTranslate && (
        <button
          type="button"
          onClick={onTranslate}
          disabled={isTranslatingField}
          title="Translate to Hindi"
          className="absolute right-2 top-2 p-1.5 rounded-md text-white transition-all hover:scale-105 disabled:opacity-50"
          style={{ backgroundColor: '#65a30d' }}
        >
          {isTranslatingField ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
        </button>
      )}
    </div>
  </div>
);

const SelectField = ({ label, name, value, onChange, options, className = '', inputStyle = {}, labelStyle = {} }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    <label className="text-[13px] font-medium" style={labelStyle}>{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full rounded-lg px-3.5 py-3.5 text-[15px] border outline-none transition-colors cursor-pointer"
      style={inputStyle}
    >
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);


const OverlayText = ({ top, left, width, height, children, fontSize = 13, fontWeight = 'normal', fontFamily = '"Noto Serif Khojki", serif' }) => (
  <div
    style={{
      position: 'absolute',
      top,
      left,
      width,
      height,
      backgroundColor: 'transparent',
      display: 'flex',
      alignItems: 'flex-start',
      padding: '0',
      fontSize: `${fontSize}px`,
      fontWeight,
      fontFamily,
      color: 'black',
      lineHeight: 1.2,
      overflow: 'visible',
      zIndex: 2,
    }}
  >
    {children}
  </div>
);

// ─── Photo overlay ───
const OverlayPhoto = ({ top, left, width, height, src }) => (
  <div
    style={{
      position: 'absolute',
      top,
      left,
      width,
      height,
      backgroundColor: 'transparent',
      zIndex: 2,
      overflow: 'hidden',
      ...(src && {
        backgroundImage: `url(${src})`,
        backgroundSize: '100% 100%', // Fills the box exactly without shrinking
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      })
    }}
  >
  </div>
);

// Y coordinates for each line in the "To" address block based on green boxes
// Y coordinates adjusted for A4 template (multiplied by 0.914694 = 1368/1495 content ratio)
const TO_LINES_Y = [38.10, 39.35, 40.47, 41.47, 42.47, 43.51, 44.59, 45.59, 46.67, 47.63, 48.71, 49.75];

// Helper to transliterate English text to Hindi using Google Input Tools
// Sends entire text as single API call (much more efficient than per-word)
const transliterateToHindi = async (text, signal) => {
  if (!text || !text.trim()) return '';

  try {
    const response = await fetch(
      `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=demopage`,
      { signal }
    );
    const data = await response.json();
    if (data[0] === 'SUCCESS' && data[1] && data[1].length > 0) {
      // The API returns an array of segments (words/spaces/punctuation).
      const translatedWords = data[1].map(segment => {
        const originalText = segment[0];

        // Prevent translating numbers (e.g., '120' -> '१२०'). 
        // If it only contains digits and symbols (no English letters), keep it exactly as it is.
        if (/^[\d\W]+$/.test(originalText)) {
          return originalText;
        }

        // If the segment has transliteration options, use the first one
        if (segment[1] && segment[1].length > 0) {
          return segment[1][0];
        }
        // Fallback to original text for punctuation/untranslatable segments like "-"
        return originalText;
      });

      let finalString = translatedWords.join('');

      // Post-processing: Force ALL Hindi numerals back into standard English digits.
      // This is necessary because Google often attaches numbers to words (like "sec-22" -> "सेक्-२२").
      const hindiToEnglishMap = {
        '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
        '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
      };
      finalString = finalString.replace(/[०-९]/g, match => hindiToEnglishMap[match]);

      return finalString;
    }
  } catch (error) {
    if (error.name === 'AbortError') return null; // Request was cancelled
    console.error('Transliteration error:', error);
  }
  return text; // Fallback: return original text
};

const CreateAadhaarPage = ({ onNavigate, darkMode, setDarkMode, initialFormData, editRecordId }) => {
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

  const [formData, setFormData] = useState(initialFormData || defaultFormData);
  const [isDownloading, setIsDownloading] = useState(false);
  const [currentRecordId, setCurrentRecordId] = useState(editRecordId || null);
  const [coords, setCoords] = useState({ x: 0, y: 0, pctX: 0, pctY: 0, show: false });
  const [isTranslatingName, setIsTranslatingName] = useState(false);
  const [isTranslatingFatherName, setIsTranslatingFatherName] = useState(false);
  const [isTranslatingAddress, setIsTranslatingAddress] = useState(false);
  const previewRef = useRef(null);

  const handleChange = (e) => {
    let { name, value } = e.target;

    // 1. Aadhaar Number (max 12 digits, numbers only)
    if (name === 'aadhaarNo') {
      value = value.replace(/\D/g, '').slice(0, 12);
    }

    // 2. VID Number (max 16 digits, numbers only)
    if (name === 'vid') {
      value = value.replace(/\D/g, '').slice(0, 16);
    }

    // 3. Enrollment Number (XXXX/XXXXX/XXXXX) -> 14 digits max
    if (name === 'enrolmentNo') {
      const clean = value.replace(/\D/g, '').slice(0, 14);
      let res = '';
      if (clean.length > 0) res += clean.substring(0, 4);
      if (clean.length > 4) res += '/' + clean.substring(4, 9);
      if (clean.length > 9) res += '/' + clean.substring(9, 14);
      value = res;
    }

    // 4. Dates (DD/MM/YYYY)
    if (name === 'issueDate' || name === 'detailsDate' || name === 'dob') {
      const clean = value.replace(/\D/g, '').slice(0, 8);
      let res = '';
      if (clean.length > 0) res += clean.substring(0, 2);
      if (clean.length > 2) res += '/' + clean.substring(2, 4);
      if (clean.length > 4) res += '/' + clean.substring(4, 8);
      value = res;
    }

    if (name === 'dob') {
      setFormData(prev => ({ ...prev, dob: value, dobLocal: value }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Relation abbreviation helper (defined early for use in useEffects)
  const getRelationAbbr = (rel) => {
    const map = {
      'Son Of': 'S/O', 'Daughter Of': 'D/O', 'Wife Of': 'W/O',
      'Husband Of': 'H/O', 'Mother Of': 'M/O', 'Father Of': 'F/O', 'Care Of': 'C/O'
    };
    return map[rel] || 'S/O';
  };

  // ─── Manual Translate: Name (English → Hindi) ───
  const handleTranslateName = async () => {
    if (!formData.name || isTranslatingName) return;
    setIsTranslatingName(true);
    try {
      const hindiName = await transliterateToHindi(formData.name);
      if (hindiName) {
        setFormData(prev => ({ ...prev, nameLocal: hindiName }));
      }
    } catch (err) {
      console.error('Name translation failed:', err);
    } finally {
      setIsTranslatingName(false);
    }
  };

  // ─── Manual Translate: Father/Spouse Name (English → Hindi) ───
  const handleTranslateFatherName = async () => {
    if (!formData.fatherName || isTranslatingFatherName) return;
    setIsTranslatingFatherName(true);
    try {
      const hindiFather = await transliterateToHindi(formData.fatherName);
      if (hindiFather) {
        setFormData(prev => ({ ...prev, fatherNameLocal: hindiFather }));
      }
    } catch (err) {
      console.error('Father name translation failed:', err);
    } finally {
      setIsTranslatingFatherName(false);
    }
  };

  // ─── Manual Translate: Address (English → Hindi) ───
  // Relation + Hindi name come from input fields directly (NOT from API)
  // Only the location parts (from the editable English Address text box) are translated via API
  const handleTranslateAddress = async () => {
    if (isTranslatingAddress) return;
    setIsTranslatingAddress(true);
    try {
      const parts = [];
      let englishTextToTranslate = formData.address || '';

      // Relation + Father name: use Hindi input field directly (no API call)
      if (formData.fatherName) {
        const rel = formData.relation !== 'Select Relation' ? getRelationAbbr(formData.relation) : 'S/O';
        const hindiName = formData.fatherNameLocal || formData.fatherName;
        parts.push(`${rel} ${hindiName}`);

        // Strip the English relation + name from the start of the english address text box so we don't translate it
        const englishPrefix = `${rel} ${formData.fatherName}`;
        if (englishTextToTranslate.startsWith(englishPrefix)) {
          englishTextToTranslate = englishTextToTranslate.substring(englishPrefix.length).replace(/^[\s,]+/, ''); // remove prefix and leading commas/spaces
        }
      }

      // Translate the remaining part of the English Address text box
      if (englishTextToTranslate.trim()) {
        const hindiAddr = await transliterateToHindi(englishTextToTranslate);
        if (hindiAddr) parts.push(hindiAddr);
      }

      if (parts.length > 0) {
        setFormData(prev => ({ ...prev, addressLocal: parts.join(', ') }));
      }
    } catch (err) {
      console.error('Address translation failed:', err);
    } finally {
      setIsTranslatingAddress(false);
    }
  };

  // Auto-generate English address into state (editable by user)
  useEffect(() => {
    const addr = buildCardAddress();
    setFormData(prev => {
      if (prev.address === addr) return prev;
      return { ...prev, address: addr };
    });
  }, [formData.fatherName, formData.relation, formData.house, formData.street, formData.locality, formData.vtc, formData.postOffice, formData.city, formData.state, formData.pinCode]);

  // Auto-update Hindi address prefix (Relation + FatherNameLocal)
  useEffect(() => {
    setFormData(prev => {
      const rel = prev.relation !== 'Select Relation' ? getRelationAbbr(prev.relation) : 'S/O';
      const hindiName = prev.fatherNameLocal || prev.fatherName;
      const newPrefix = hindiName ? `${rel} ${hindiName}` : '';

      let currentLocal = prev.addressLocal || '';

      // Look for an existing relation prefix at the start of the string
      const match = currentLocal.match(/^(S\/O|D\/O|W\/O|H\/O|M\/O|F\/O|C\/O)\s+([^,]+)/i);

      if (match) {
        // Replace the existing prefix
        const oldPrefix = match[0];
        if (newPrefix) {
          currentLocal = currentLocal.replace(oldPrefix, newPrefix);
        } else {
          currentLocal = currentLocal.substring(oldPrefix.length).replace(/^[\s,]+/, '');
        }
      } else {
        // Prepend it if no prefix exists yet
        if (newPrefix) {
          currentLocal = currentLocal ? `${newPrefix}, ${currentLocal}` : newPrefix;
        }
      }

      if (prev.addressLocal === currentLocal) return prev;
      return { ...prev, addressLocal: currentLocal };
    });
  }, [formData.fatherNameLocal, formData.fatherName, formData.relation]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          photo: file,
          photoPreview: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Shared: capture preview as A4 canvas (2480x3508 at 300 DPI)
  const captureA4Canvas = async () => {
    if (!previewRef.current) return null;

    const element = previewRef.current;
    const originalTransform = element.style.transform;
    const originalMarginBottom = element.style.marginBottom;

    // Temporarily remove scale transform and margins for a pristine 1:1 layout capture
    element.style.transform = 'none';
    element.style.marginBottom = '0';

    // Capture using html2canvas
    const canvas = await html2canvas(element, {
      scale: 5, // 5x scale provides high resolution
      useCORS: true,
      backgroundColor: '#ffffff',
    });

    // Restore original transform and margin styles
    element.style.transform = originalTransform;
    element.style.marginBottom = originalMarginBottom;

    // Create A4 canvas at 500 DPI (4134x5846) for crisp printing and standard file size
    const A4_W = 4134;
    const A4_H = 5846;
    const a4Canvas = document.createElement('canvas');
    a4Canvas.width = A4_W;
    a4Canvas.height = A4_H;
    const ctx = a4Canvas.getContext('2d');

    // Draw white background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, A4_W, A4_H);

    // Apply contrast and saturation boost to make colors pop and prevent dullness in print/PDF
    ctx.filter = 'contrast(1.1) saturate(1.05)';
    ctx.drawImage(canvas, 0, 0, A4_W, A4_H);
    ctx.filter = 'none';

    return a4Canvas;
  };

  // Download as PNG image (A4 at 300 DPI)
  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const a4Canvas = await captureA4Canvas();
      if (!a4Canvas) return;
      const link = document.createElement('a');
      link.download = `aadhaar-${formData.name || 'card'}.png`;
      link.href = a4Canvas.toDataURL('image/png', 1.0);
      link.click();
    } catch (err) {
      console.error('Image download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  // Download as PDF (A4)
  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const a4Canvas = await captureA4Canvas();
      if (!a4Canvas) return;
      // Use high quality JPEG (0.95 quality compresses much better than 1.0 while remaining indistinguishable)
      const imgData = a4Canvas.toDataURL('image/jpeg', 0.95);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
      pdf.save(`aadhaar-${formData.name || 'card'}.pdf`);

      // Save / update localStorage record
      const safeRead = () => {
        try { return JSON.parse(localStorage.getItem('mahadev_aadhaars') || '[]'); }
        catch { return []; }
      };

      if (currentRecordId) {
        // EDIT MODE: update existing record by ID
        const updated = safeRead().map(r =>
          r.id === currentRecordId
            ? {
              ...r,
              name: formData.name || 'Unknown',
              aadhaarNo: formData.aadhaarNo || '',
              dob: formData.dob || '',
              gender: formData.gender || '',
              downloadedAt: new Date().toISOString(),
              formData: { ...formData, photo: null },
            }
            : r
        );
        localStorage.setItem('mahadev_aadhaars', JSON.stringify(updated));
      } else {
        // NEW record
        const record = {
          id: Date.now().toString(),
          downloadedAt: new Date().toISOString(),
          name: formData.name || 'Unknown',
          aadhaarNo: formData.aadhaarNo || '',
          dob: formData.dob || '',
          gender: formData.gender || '',
          formData: { ...formData, photo: null },
        };
        localStorage.setItem('mahadev_aadhaars', JSON.stringify([record, ...safeRead()]));
        setCurrentRecordId(record.id);
      }

    } catch (err) {
      console.error('PDF download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  // getRelationAbbr is now defined earlier (before useEffects)

  // Build address lines for the "To" section
  const buildToLines = () => {
    const lines = [];
    if (formData.nameLocal) lines.push(formData.nameLocal);
    if (formData.name) lines.push(formData.name);
    if (formData.fatherName) {
      const rel = formData.relation !== 'Select Relation' ? getRelationAbbr(formData.relation) : 'S/O';
      lines.push(`${rel} ${formData.fatherName},`);
    }
    if (formData.house) lines.push(` ${formData.house},`);
    if (formData.street) lines.push(formData.street + ',');
    if (formData.locality) lines.push(formData.locality + ',');
    if (formData.vtc) lines.push(`VTC: ${formData.vtc},`);
    if (formData.postOffice) lines.push(`PO: ${formData.postOffice},`);
    if (formData.city) lines.push(`District: ${formData.city},`);
    if (formData.state && formData.state !== 'Select State') lines.push(`State: ${formData.state},`);
    if (formData.pinCode) lines.push(`PIN Code: ${formData.pinCode},`);
    if (formData.mobileNo) lines.push(`Mobile: ${formData.mobileNo}`);
    return lines;
  };

  // Build full address string
  const buildFullAddress = () => {
    const stateVal = formData.state && formData.state !== 'Select State' ? formData.state : '';
    return [
      formData.house ? ` ${formData.house}` : '',
      formData.street, formData.locality, formData.vtc ? `VTC: ${formData.vtc}` : '',
      formData.postOffice ? `PO: ${formData.postOffice}` : '',
      formData.city ? `DIST: ${formData.city}` : '',
      stateVal,
      formData.pinCode ? `- ${formData.pinCode}` : '',
    ].filter(Boolean).join(', ');
  };

  // Build address for back card (no VTC/PO/DIST prefixes)
  const buildCardAddress = () => {
    const stateVal = formData.state && formData.state !== 'Select State' ? formData.state : '';
    const parts = [];
    // Prepend Relation/FatherName
    if (formData.fatherName) {
      const rel = formData.relation !== 'Select Relation' ? getRelationAbbr(formData.relation) : 'S/O';
      parts.push(`${rel} ${formData.fatherName}`);
    }
    const addressParts = [
      formData.house ? ` ${formData.house}` : '',
      formData.street, formData.locality, formData.vtc || '',
      formData.postOffice || '',
      formData.city || '',
      stateVal,
      formData.pinCode ? `- ${formData.pinCode}` : '',
    ].filter(Boolean);
    return [...parts, ...addressParts].join(', ');
  };

  const formatAadhaar = (num) => {
    if (!num) return '';
    // Strip existing spaces, then add double non-breaking spaces for a clear, visible gap after every 4 digits
    return num.replace(/\s/g, '').replace(/(\d{4})(?=\d)/g, '$1\u00A0');
  };

  const today = new Date();
  const currentDateStr = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getFullYear()}`;
  const currentTimeStr = `${today.getHours().toString().padStart(2, '0')}:${today.getMinutes().toString().padStart(2, '0')}:${today.getSeconds().toString().padStart(2, '0')}`;

  const genderDisplay = () => {
    if (!formData.gender || formData.gender === 'GENDER') return '';
    const map = { Male: 'पुरुष / Male', Female: 'महिला / Female', Transgender: 'ट्रांसजेंडर / Transgender' };
    return map[formData.gender] || formData.gender;
  };

  // Format enrollment number as XXXX/XXXXX/XXXXX
  const formatEnrollment = (val) => {
    if (!val) return '';
    const clean = val.replace(/\D/g, '');
    let res = '';
    if (clean.length > 0) res += clean.substring(0, 4);
    if (clean.length > 4) res += '/' + clean.substring(4, 9);
    if (clean.length > 9) res += '/' + clean.substring(9, 14);
    return res;
  };

  // Apply Google font (Noto Serif Khojki) to all numeric parts and slashes in a string
  const formatNumbers = (text, numberStyle = {}) => {
    if (typeof text !== 'string') return text;
    const parts = text.split(/([\d/]+)/g);
    return parts.map((part, i) =>
      /[\d/]+/.test(part) ? (
        <span key={i} style={{ fontFamily: '"Noto Serif Khojki", serif', ...numberStyle }}>{part}</span>
      ) : (
        <span key={i}>{part}</span> // Removed whiteSpace: 'pre-wrap' as it causes unevenness in Hindi font rendering during image capture
      )
    );
  };

  return (
    <div className="flex min-h-screen transition-colors duration-300" style={{ backgroundColor: bg }}>

      {/* Sidebar */}
      <aside className="w-48 flex flex-col shrink-0 border-r transition-colors duration-300" style={{ backgroundColor: sidebarBg, borderColor: border }}>
        {/* Logo */}
        <div className="px-5 py-5 border-b" style={{ borderColor: border }}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: accentGreen }}>
              <CreditCard className="w-3.5 h-3.5 text-white" />
            </div>
            <div>
              <div className="text-xs font-black tracking-tight leading-none" style={{ color: textPrimary }}>MAHADEV PRINTS</div>
              <div className="text-[9px] tracking-widest uppercase mt-0.5" style={{ color: textMuted }}>E-Aadhaar</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          <div className="text-[9px] font-bold uppercase tracking-widest px-2 mb-1" style={{ color: textMuted }}>Services</div>
          {/* Active item (now clickable to reset form) */}
          <button
            onClick={() => onNavigate('create')}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full text-left transition-colors"
            style={{ backgroundColor: accentLight, color: accentText }}
          >
            <CreditCard className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-bold">Create Aadhaar</span>
          </button>
          {/* Generated list */}
          <button
            onClick={() => onNavigate('generated')}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full text-left transition-colors"
            style={{ color: textMuted }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = d ? '#2e3330' : '#f3f4f6'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <span className="text-xs font-medium">Generated Aadhaar</span>
          </button>
        </nav>

        {/* Dark toggle + Back */}
        <div className="px-3 pb-5 flex flex-col gap-2">
          <button
            onClick={() => setDarkMode(!d)}
            className="w-full flex items-center gap-2 text-[11px] px-2 py-2 rounded-lg transition-colors"
            style={{ color: textMuted, backgroundColor: d ? '#2e3330' : '#f3f4f6' }}
          >
            {d ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {d ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button
            onClick={() => onNavigate('home')}
            className="w-full flex items-center gap-2 text-[11px] px-2 py-2 rounded-lg hover:bg-opacity-10 transition-colors"
            style={{ color: textMuted }}
            onMouseEnter={e => e.currentTarget.style.color = accentGreen}
            onMouseLeave={e => e.currentTarget.style.color = textMuted}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="border-b px-6 py-3 flex items-center justify-between transition-colors" style={{ backgroundColor: headerBg, borderColor: border }}>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-1.5 text-xs transition font-medium"
              style={{ color: textMuted }}
              onMouseEnter={e => e.currentTarget.style.color = accentGreen}
              onMouseLeave={e => e.currentTarget.style.color = textMuted}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </button>
            <span style={{ color: border }}>/</span>
            <span className="text-xs font-semibold" style={{ color: textPrimary }}>
              {editRecordId ? 'Edit Aadhaar' : 'Create Aadhaar'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {currentRecordId || editRecordId ? (
              <span className="text-[10px] font-semibold px-3 py-1 rounded-full border" style={{ backgroundColor: d ? '#1a1f2e' : '#eff6ff', borderColor: d ? '#2d3a5c' : '#bfdbfe', color: d ? '#93c5fd' : '#2563eb' }}>
                ✏️ Edit Mode — Download to update record
              </span>
            ) : (
              <span className="text-[10px] font-semibold px-3 py-1 rounded-full border" style={{ backgroundColor: accentLight, borderColor: accentBorder, color: accentText }}>⚡ Free Service</span>
            )}
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="w-full mx-auto flex flex-col gap-5">

            {/* LEFT: Form */}
            <div className="w-full">
              <div className="rounded-xl border shadow-sm p-6 transition-colors" style={{ backgroundColor: cardBg, borderColor: border }}>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="p-1.5 rounded-lg" style={{ backgroundColor: accentGreen }}>
                    <CreditCard className="w-3.5 h-3.5 text-white" />
                  </div>
                  <h1 className="text-sm font-black" style={{ color: textPrimary }}>Fill Aadhaar Details</h1>
                </div>
                <p className="text-[11px] mb-5 ml-8" style={{ color: textMuted }}>Live preview updates as you type · Use <span style={{ color: '#2563eb', fontWeight: 600 }}>🔤 Translate</span> buttons for Hindi</p>

                <div className="grid grid-cols-4 gap-4">
                  {/* Row 1 */}
                  <InputField className="col-span-2" label="Aadhar Card No." name="aadhaarNo" value={formData.aadhaarNo} onChange={handleChange} placeholder="1234 5678 9012" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField className="col-span-2" label="VID" name="vid" value={formData.vid} onChange={handleChange} placeholder="VID Number" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />

                  {/* Row 2 */}
                  <InputField className="col-span-2" label="Enrollment No" name="enrolmentNo" value={formData.enrolmentNo} onChange={handleChange} placeholder="0000/00000/00000" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField className="col-span-1" label="Issue Date" name="issueDate" value={formData.issueDate} onChange={handleChange} placeholder="DD/MM/YYYY" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField className="col-span-1" label="Details Date" name="detailsDate" value={formData.detailsDate} onChange={handleChange} placeholder="DD/MM/YYYY" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />

                  {/* Row 3 */}
                  <InputField className="col-span-2" label="Name (English)" name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField
                    className="col-span-2"
                    label="Name (Hindi/Local)"
                    name="nameLocal"
                    value={formData.nameLocal}
                    onChange={handleChange}
                    placeholder="हिंदी नाम"
                    inputStyle={inputStyle}
                    labelStyle={{ color: textLabel }}
                    onFocus={e => Object.assign(e.target.style, focusStyle)}
                    onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })}
                    onTranslate={handleTranslateName}
                    isTranslatingField={isTranslatingName}
                  />

                  {/* Row 4 */}
                  <SelectField className="col-span-1" label="Relation" name="relation" value={formData.relation} onChange={handleChange} options={RELATIONS} inputStyle={inputStyle} labelStyle={{ color: textLabel }} />
                  <InputField className="col-span-1" label="Father/Spouse Name" name="fatherName" value={formData.fatherName} onChange={handleChange} placeholder="Father Name" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField
                    className="col-span-2"
                    label="Father/Spouse Name (Hindi)"
                    name="fatherNameLocal"
                    value={formData.fatherNameLocal}
                    onChange={handleChange}
                    placeholder="हिंदी नाम"
                    inputStyle={inputStyle}
                    labelStyle={{ color: textLabel }}
                    onFocus={e => Object.assign(e.target.style, focusStyle)}
                    onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })}
                    onTranslate={handleTranslateFatherName}
                    isTranslatingField={isTranslatingFatherName}
                  />

                  {/* Row 5 */}
                  <InputField className="col-span-1" label="Mobile No" name="mobileNo" value={formData.mobileNo} onChange={handleChange} placeholder="98XXXXXXXX" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField className="col-span-1" label="Date Of Birth" name="dob" value={formData.dob} onChange={handleChange} placeholder="DD/MM/YYYY" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <SelectField className="col-span-1" label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={GENDERS} inputStyle={inputStyle} labelStyle={{ color: textLabel }} />
                  <InputField className="col-span-1" label="Local Language" name="localLanguage" value={formData.localLanguage} onChange={handleChange} placeholder="Language" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />

                  {/* Row 6 */}
                  <InputField className="col-span-1" label="House" name="house" value={formData.house} onChange={handleChange} placeholder="House No" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField className="col-span-1" label="Street" name="street" value={formData.street} onChange={handleChange} placeholder="Street/Gali" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField className="col-span-1" label="Locality" name="locality" value={formData.locality} onChange={handleChange} placeholder="Locality" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField className="col-span-1" label="VTC" name="vtc" value={formData.vtc} onChange={handleChange} placeholder="VTC" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />

                  {/* Row 7 */}
                  <InputField className="col-span-1" label="Post Office" name="postOffice" value={formData.postOffice} onChange={handleChange} placeholder="Post Office" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <InputField className="col-span-1" label="City" name="city" value={formData.city} onChange={handleChange} placeholder="City" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />
                  <SelectField className="col-span-1" label="State" name="state" value={formData.state} onChange={handleChange} options={INDIAN_STATES} inputStyle={inputStyle} labelStyle={{ color: textLabel }} />
                  <InputField className="col-span-1" label="Pin Code" name="pinCode" value={formData.pinCode} onChange={handleChange} placeholder="Pin Code" inputStyle={inputStyle} labelStyle={{ color: textLabel }} onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })} />

                  {/* Address Text Areas */}
                  <div className="col-span-2 flex flex-col gap-1">
                    <label className="text-[13px] font-medium" style={{ color: textLabel }}>Address (English) <span className="text-xs" style={{ color: textMuted }}>(auto-generated, editable)</span></label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Auto-built from fields above"
                      rows={3}
                      className="w-full rounded-lg px-3.5 py-3.5 text-[15px] border outline-none transition-colors resize-none"
                      style={{ ...inputStyle, caretColor: accentGreen }}
                      onFocus={e => Object.assign(e.target.style, focusStyle)}
                      onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })}
                    />
                  </div>

                  <InputField
                    className="col-span-2"
                    label="Address (Hindi)"
                    name="addressLocal"
                    value={formData.addressLocal}
                    onChange={handleChange}
                    placeholder="हिंदी में पूरा पता"
                    isTextArea={true}
                    rows={3}
                    inputStyle={inputStyle}
                    labelStyle={{ color: textLabel }}
                    onFocus={e => Object.assign(e.target.style, focusStyle)}
                    onBlur={e => Object.assign(e.target.style, { borderColor: inputBorder, boxShadow: 'none' })}
                    onTranslate={handleTranslateAddress}
                    isTranslatingField={isTranslatingAddress}
                  />

                  {/* Photo + Buttons Row */}
                  <div className="col-span-4 grid grid-cols-4 gap-4 items-end">
                    {/* Photo */}
                    <div className="flex flex-col gap-1 col-span-1">
                      <label className="text-[13px] font-medium" style={{ color: textLabel }}>Photo</label>
                      <div
                        onClick={() => document.getElementById('photo-upload').click()}
                        className="border-2 border-dashed rounded-lg p-3 flex items-center justify-center cursor-pointer transition-colors"
                        style={{ borderColor: inputBorder }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = accentGreen}
                        onMouseLeave={e => e.currentTarget.style.borderColor = inputBorder}
                      >
                        {formData.photoPreview ? (
                          <img src={formData.photoPreview} alt="Preview" className="max-h-[60px] rounded object-cover" />
                        ) : (
                          <div className="flex items-center gap-2" style={{ color: textMuted }}>
                            <Upload className="w-4 h-4" />
                            <span className="text-xs">Upload Photo</span>
                          </div>
                        )}
                        <input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      </div>
                    </div>

                    {/* Download Button */}
                    <button
                      onClick={handleDownload}
                      disabled={isDownloading}
                      className="col-span-1 w-full flex items-center justify-center gap-2 disabled:opacity-60 font-bold text-[15px] px-6 py-3.5 rounded-lg transition hover:scale-[1.02]"
                      style={buttonStyle}
                    >
                      {isDownloading ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Downloading...</>
                      ) : (
                        <><Download className="w-4 h-4" /> Image</>
                      )}
                    </button>

                    {/* Download as PDF Button */}
                    <button
                      onClick={handleDownloadPDF}
                      disabled={isDownloading}
                      className="col-span-1 w-full flex items-center justify-center gap-2 disabled:opacity-60 font-bold text-[15px] px-6 py-3.5 rounded-lg transition hover:scale-[1.02]"
                      style={buttonStyle}
                    >
                      {isDownloading ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Downloading...</>
                      ) : (
                        <><Download className="w-4 h-4" /> PDF</>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        if (currentRecordId || editRecordId) {
                          onNavigate('create'); // Hard reset through app state
                        } else {
                          setFormData(defaultFormData);
                        }
                      }}
                      className="col-span-1 w-full px-4 py-3.5 rounded-lg text-[15px] font-semibold transition border"
                      style={{ borderColor: inputBorder, color: textMuted, backgroundColor: 'transparent' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = d ? '#2e3330' : '#f9fafb'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      Clear Form
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Live Preview */}
            <div className="w-full">
              <div className="rounded-xl border shadow-sm p-4 transition-colors" style={{ backgroundColor: cardBg, borderColor: border }}>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: textMuted }}>Live Preview</h2>
                  <span className="text-[10px]" style={{ color: textMuted }}>Real-time · A4 format</span>
                </div>

                {/* ─── THE PREVIEW: Template image with overlaid text ─── */}
                <div
                  ref={previewRef}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    // Account for the CSS scale (0.41)
                    const scale = 0.41;
                    const x = (e.clientX - rect.left) / scale;
                    const y = (e.clientY - rect.top) / scale;
                    const pctX = ((x / 1414) * 100).toFixed(1);
                    const pctY = ((y / 2000) * 100).toFixed(1);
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
                    width: '1414px',
                    height: '2000px',
                    transformOrigin: 'top left',
                    transform: 'scale(0.41)',
                    marginBottom: '-1180px',
                    cursor: 'crosshair',
                    backgroundColor: 'white',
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
                    src="/templates/adharsample.png"
                    alt="Aadhaar Template"
                    style={{ width: '1414px', height: '2000px', display: 'block' }}
                    crossOrigin="anonymous"
                  />

                  {/* ============================================= */}
                  {/* SECTION 1: TOP-LEFT LETTER — "To" block */}
                  {/* ============================================= */}
                  {/* Enrollment Number */}
                  <OverlayText top="33.6%" left="32%" width="30%" height="1.3%" fontSize={20} fontFamily='"Noto Serif Khojki", serif' fontWeight='bold'>
                    {formatNumbers(formatEnrollment(formData.enrolmentNo))}
                  </OverlayText>

                  {/* The 'To' text placed just above the first address line */}
                  <OverlayText top="37%" left="14.29%" width="30%" height="1.3%" fontSize={15}>
                    To
                  </OverlayText>

                  {/* Address Lines using exact box coordinates per line */}
                  {buildToLines().map((line, i) => {
                    const isHindi = /[\u0900-\u097F]/.test(line);
                    return (
                      <OverlayText
                        key={i}
                        top={`${TO_LINES_Y[i] || (49.75 + (i - 11) * 1.05)}%`}
                        left="14.29%"
                        width="30%"
                        height="1.5%"
                        fontSize={15}
                      >
                        <div style={{ fontWeight: 'normal' }}>{formatNumbers(line, isHindi ? { position: 'relative', top: '1.5px' } : {})}</div>
                      </OverlayText>
                    );
                  })}

                  {/* Letter — Aadhaar Number (Box: left 20.76%, top 65.86%, height 1.32% -> ~18px) */}
                  <OverlayText top="65.6%" left="20.76%" width="42%" height="2.8%" fontSize={23} fontWeight="bold" fontFamily='"Noto Serif Khojki", serif'>
                    {formatNumbers(formatAadhaar(formData.aadhaarNo))}
                  </OverlayText>

                  {/* Letter — VID (Box: left 24.12%, top 67.50%, height 0.68% -> ~9px) */}
                  <OverlayText top="67.1%" left="20.7%" width="42%" height="1.7%" fontSize={14} fontFamily='"Noto Serif Khojki", serif' fontWeight="bold">
                    {formData.vid ? formatNumbers(`VID : ${formatAadhaar(formData.vid)}`) : ''}
                  </OverlayText>

                  {/* Verify Stamp Image */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '53.8%',
                      left: '17%',
                      width: '8%',
                      zIndex: 2,
                    }}
                  >
                    <img
                      src="/templates/image.png"
                      alt="Verify Stamp"
                      style={{ width: '100%', height: 'auto' }}
                      crossOrigin="anonymous"
                    />
                  </div>

                  {/* Verify Date — Current Date/Time */}
                  <OverlayText top="56%" left="18.6%" width="15%" height="1%" fontSize={7} fontFamily='"Noto Serif Khojki", serif'>
                    {` ${currentDateStr} ${currentTimeStr}`}
                  </OverlayText>
                  {/* ============================================= */}
                  {/* SECTION 2: BOTTOM-LEFT CARD (Front) */}
                  {/* ============================================= */}

                  {/* Front card — Issue Date */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '80%',
                      left: '9%',
                      transform: 'rotate(-90deg)',
                      transformOrigin: 'left top',
                      fontSize: '11px',
                      fontFamily: 'Arial, sans-serif',
                      color: 'black',
                      zIndex: 2,
                      fontWeight: 'bold',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {formData.issueDate}
                  </div>

                  {/* Front card — Info Block (Merged Name, DOB, Gender) */}
                  <OverlayText top="76.2%" left="21.59%" width="25%" height="7%" fontSize={16} debugColor="transparent">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '100%' }}>
                      {formData.nameLocal && (
                        <div style={{ fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", sans-serif', paddingTop: '2px', lineHeight: 1, marginBottom: '2px' }}>
                          {formData.nameLocal}
                        </div>
                      )}
                      {formData.name && (
                        <div style={{ fontFamily: '"Noto Serif Khojki", serif' }}>
                          {formData.name}
                        </div>
                      )}
                      <div style={{ marginLeft: '1px' }}>
                        {formData.dob ? formatNumbers(`जन्म तिथि/DOB: ${formData.dob}`) : ''}
                      </div>
                      <div style={{ marginLeft: '1px' }}>
                        {genderDisplay()}
                      </div>
                    </div>
                  </OverlayText>

                  {/* Front card — Aadhaar No (Perfectly Centered in left half) */}
                  <OverlayText top="89%" left="3%" width="50%" height="2.4%" fontSize={23} fontWeight="bold" fontFamily='"Noto Serif Khojki", serif'>
                    <div style={{ textAlign: 'center', width: '100%' }}>
                      {formatNumbers(formatAadhaar(formData.aadhaarNo))}
                    </div>
                  </OverlayText>

                  {/* Front card — Photo (Box: left 11.76%, top 76.77%, w 8.41%, h 7.91%) */}
                  <OverlayPhoto
                    top="76.7%"
                    left="11.5%"
                    width="9%"
                    height="8%"
                    src={formData.photoPreview}
                  />

                  {/* ============================================= */}
                  {/* SECTION 3: BOTTOM-RIGHT CARD (Back) */}
                  {/* ============================================= */}

                  {/* Back card — Details Date */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '81.2%',
                      left: '50.7%',
                      transform: 'rotate(-90deg)',
                      transformOrigin: 'left top',
                      fontSize: '11px',
                      fontFamily: 'Arial, sans-serif',
                      // fontFamily: '"Noto Serif Khojki", serif',
                      color: 'black',
                      fontWeight: 'bold',
                      zIndex: 2,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {formData.detailsDate}
                  </div>

                  {/* Back card — Address Hindi */}
                  <OverlayText top="76.6%" left="53%" width="23%" height="4.5%" fontSize={14} fontFamily='"Noto Sans Devanagari", "Mangal", "Nirmala UI", "Noto Serif Khojki", sans-serif'>
                    <div style={{ width: '100%', wordWrap: 'break-word' }}>
                      {formatNumbers(formData.addressLocal, { position: 'relative', top: '1.5px' })}
                    </div>
                  </OverlayText>

                  {/* Back card — Address English */}
                  <OverlayText top="81.5%" left="53%" width="22%" height="4.5%" fontSize={14} fontFamily='"Noto Serif Khojki", serif'>
                    <div style={{ width: '100%', wordWrap: 'break-word', }}>
                      {formatNumbers(formData.address)}
                    </div>
                  </OverlayText>

                  {/* Back card — Aadhaar No */}
                  <OverlayText top="87.8%" left="65.3%" width="35%" height="2.2%" fontSize={23} fontWeight="bold" fontFamily='"Noto Serif Khojki", serif'>
                    {formatNumbers(formatAadhaar(formData.aadhaarNo))}
                  </OverlayText>

                  {/* Back card — VID */}
                  <OverlayText top="89.2%" left="65.5%" width="35%" height="1.3%" fontSize={14} fontFamily='"Noto Serif Khojki", serif' fontWeight="bold">
                    {formData.vid ? formatNumbers(`VID : ${formatAadhaar(formData.vid)}`) : ''}
                  </OverlayText>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreateAadhaarPage;




