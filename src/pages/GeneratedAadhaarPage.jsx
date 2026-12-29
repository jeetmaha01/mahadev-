import React, { useState, useEffect } from 'react';
import { ArrowLeft, CreditCard, Trash2, Download, Moon, Sun, FileText, Calendar, User, Pencil, ChevronRight } from 'lucide-react';

const GeneratedAadhaarPage = ({ onNavigate, darkMode, setDarkMode, onRedownload, onEdit }) => {
  const d = darkMode;
  const [records, setRecords] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const bg          = d ? '#1c1f1d' : '#e5e7eb';
  const sidebarBg   = d ? '#161917' : '#f3f4f6';
  const cardBg      = d ? '#252826' : '#ffffff';
  const headerBg    = d ? '#1e2120' : '#ffffff';
  const border      = d ? '#2e3330' : '#d1d5db';
  const textPrimary = d ? '#e8ede9' : '#111827';
  const textMuted   = d ? '#7a8a7d' : '#4b5563';
  const accentGreen = '#65a30d';
  const accentLight = d ? '#1a2410' : '#ecfccb';
  const accentBorder= d ? '#2d4015' : '#bef264';
  const accentText  = d ? '#a3d43a' : '#4d7c0f';
  const dangerBg    = d ? '#2a1515' : '#fef2f2';
  const dangerText  = d ? '#f87171' : '#dc2626';
  const editBg      = d ? '#1a1f2e' : '#eff6ff';
  const editBorder  = d ? '#2d3a5c' : '#bfdbfe';
  const editText    = d ? '#93c5fd' : '#2563eb';

  const loadRecords = () => {
    const stored = JSON.parse(localStorage.getItem('mahadev_aadhaars') || '[]');
    setRecords(stored);
  };

  useEffect(() => {
    loadRecords();
    window.addEventListener('focus', loadRecords);
    return () => window.removeEventListener('focus', loadRecords);
  }, []);

  const handleDelete = (id) => {
    const updated = records.filter(r => r.id !== id);
    setRecords(updated);
    localStorage.setItem('mahadev_aadhaars', JSON.stringify(updated));
    setDeleteConfirm(null);
  };

  const handleClearAll = () => {
    if (window.confirm("⚠️ Are you sure you want to delete ALL generated Aadhaar cards? This action cannot be undone.")) {
      setRecords([]);
      localStorage.removeItem('mahadev_aadhaars');
      setDeleteConfirm(null);
    }
  };

  const maskAadhaar = (no) => {
    if (!no) return '—';
    const digits = no.replace(/\D/g, '');
    if (digits.length < 12) return no;
    return `XXXX XXXX ${digits.slice(8, 12)}`;
  };

  const formatDate = (iso) => {
    try {
      const dt = new Date(iso);
      return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        + ' · ' + dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch { return iso; }
  };

  const avatarColor = (name) => {
    const colors = ['#65a30d', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ec4899', '#14b8a6'];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
  };

  return (
    <div className="flex min-h-screen transition-colors duration-300" style={{ backgroundColor: bg }}>

      {/* Sidebar */}
      <aside className="w-48 flex flex-col shrink-0 border-r transition-colors duration-300" style={{ backgroundColor: sidebarBg, borderColor: border }}>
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

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          <div className="text-[9px] font-bold uppercase tracking-widest px-2 mb-1" style={{ color: textMuted }}>Services</div>
          <button
            onClick={() => onNavigate('create')}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg w-full text-left transition-colors"
            style={{ color: textMuted }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = d ? '#2e3330' : '#f3f4f6'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <CreditCard className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-medium">Create Aadhaar</span>
          </button>
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg" style={{ backgroundColor: accentLight, color: accentText }}>
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-bold">Generated Aadhaar</span>
          </div>
        </nav>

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

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b px-6 py-3 flex items-center justify-between transition-colors"
          style={{ backgroundColor: headerBg, borderColor: border }}>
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
            <span className="text-xs font-semibold" style={{ color: textPrimary }}>Generated Aadhaar</span>
          </div>
          <span className="text-[10px] font-semibold px-3 py-1 rounded-full border"
            style={{ backgroundColor: accentLight, borderColor: accentBorder, color: accentText }}>
            {records.length} record{records.length !== 1 ? 's' : ''} stored
          </span>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-5xl mx-auto">

            {records.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-28 text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: accentLight }}>
                  <FileText className="w-8 h-8" style={{ color: accentGreen }} />
                </div>
                <h2 className="text-base font-black mb-2" style={{ color: textPrimary }}>No Records Yet</h2>
                <p className="text-sm mb-6 max-w-xs leading-relaxed" style={{ color: textMuted }}>
                  Aadhaar cards you download as PDF will appear here automatically.
                </p>
                <button
                  onClick={() => onNavigate('create')}
                  className="flex items-center gap-2 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition hover:opacity-90"
                  style={{ backgroundColor: accentGreen }}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Create &amp; Download Aadhaar
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((record) => (
                  <div key={record.id}>
                    {deleteConfirm === record.id ? (
                      /* Delete confirm */
                      <div className="rounded-2xl border p-5 flex items-center justify-between"
                        style={{ backgroundColor: dangerBg, borderColor: d ? '#5a2020' : '#fecaca' }}>
                        <div>
                          <p className="text-sm font-bold" style={{ color: dangerText }}>Delete this record?</p>
                          <p className="text-xs mt-0.5" style={{ color: textMuted }}>
                            <strong>{record.name}</strong>'s Aadhaar will be permanently removed from this device.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="text-xs font-semibold px-4 py-2 rounded-lg border transition"
                            style={{ borderColor: border, color: textMuted }}
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleDelete(record.id)}
                            className="text-xs font-bold px-4 py-2 rounded-lg text-white transition hover:opacity-90"
                            style={{ backgroundColor: '#dc2626' }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Record card */
                      <div className="rounded-2xl border transition-all hover:shadow-md"
                        style={{ backgroundColor: cardBg, borderColor: border }}>
                        <div className="flex items-center gap-4 px-5 py-4">

                          {/* Avatar */}
                          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-sm font-black text-white"
                            style={{ backgroundColor: avatarColor(record.name) }}>
                            {(record.name || '?').charAt(0).toUpperCase()}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-3 flex-wrap">
                              <span className="text-sm font-bold" style={{ color: textPrimary }}>
                                {record.name || '—'}
                              </span>
                              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md" style={{ backgroundColor: d ? '#2e3330' : '#f3f4f6', color: textMuted }}>
                                {maskAadhaar(record.aadhaarNo)}
                              </span>
                              {record.gender && record.gender !== 'GENDER' && (
                                <span className="text-[11px]" style={{ color: textMuted }}>{record.gender}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                              {record.dob && (
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" style={{ color: textMuted }} />
                                  <span className="text-[11px]" style={{ color: textMuted }}>{record.dob}</span>
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <span className="text-[11px]" style={{ color: textMuted }}>
                                  Downloaded {formatDate(record.downloadedAt)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* 3 Action Buttons */}
                          <div className="flex items-center gap-2 shrink-0">
                            {/* Edit */}
                            <button
                              onClick={() => onEdit(record)}
                              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition hover:opacity-80"
                              style={{ backgroundColor: editBg, color: editText, border: `1px solid ${editBorder}` }}
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>

                            {/* Download Again */}
                            <button
                              onClick={() => onRedownload(record)}
                              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition hover:opacity-80"
                              style={{ backgroundColor: accentLight, color: accentText, border: `1px solid ${accentBorder}` }}
                              title="Download Again"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => setDeleteConfirm(record.id)}
                              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition hover:opacity-80"
                              style={{ backgroundColor: dangerBg, color: dangerText, border: `1px solid ${d ? '#5a2020' : '#fecaca'}` }}
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Floating Delete All Button */}
        {records.length > 0 && (
          <button
            onClick={handleClearAll}
            className="fixed bottom-6 right-6 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-3 rounded-xl shadow-lg transition-all hover:scale-105 z-50"
            style={{ boxShadow: '0 8px 20px rgba(220,38,38,0.3)' }}
          >
            <Trash2 className="w-4 h-4" />
            Delete All Data
          </button>
        )}
      </main>
    </div>
  );
};

export default GeneratedAadhaarPage;
