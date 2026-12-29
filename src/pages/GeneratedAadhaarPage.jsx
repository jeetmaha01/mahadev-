import React, { useState, useEffect } from 'react';
import { Trash2, Download, FileText, Calendar, Pencil, Plus, Search, X } from 'lucide-react';
import StudioShell, { getStudioTheme } from '../components/StudioShell';

const GeneratedAadhaarPage = ({ onNavigate, darkMode, setDarkMode, onRedownload, onEdit }) => {
  const theme = getStudioTheme(darkMode, 'aadhaar');
  const { d, cardBg, border, borderStrong, textPrimary, textSecondary, textMuted, inputStyle, focusStyle, primaryBtnStyle, secondaryBtnStyle, dangerBg, dangerBorder, dangerText, accent } = theme;
  const [records, setRecords] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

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

  const avatarPalette = (name) => {
    const palette = [
      { bg: '#BAE1FF', text: '#0F3D6E' },
      { bg: '#FFDFBA', text: '#7C3E08' },
      { bg: '#BAFFC9', text: '#0F5132' },
      { bg: '#E6B3FF', text: '#4C1D95' },
      { bg: '#FFB3BA', text: '#7F1D1D' },
      { bg: '#FFB3E6', text: '#831843' },
    ];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) hash += name.charCodeAt(i);
    return palette[hash % palette.length];
  };

  const filteredRecords = records.filter((r) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (r.name || '').toLowerCase().includes(q) ||
      (r.aadhaarNo || '').replace(/\s/g, '').includes(q.replace(/\s/g, ''))
    );
  });

  return (
    <StudioShell
      activePage="generated"
      subtitle="Saved Archive"
      breadcrumb="Saved Aadhaar Records"
      accentKey="aadhaar"
      darkMode={darkMode}
      setDarkMode={setDarkMode}
      onNavigate={onNavigate}
      headerBadge={
        <span
          className="hidden sm:inline-flex items-center text-[10px] font-semibold uppercase tracking-[0.12em] px-3 py-1 rounded-full border tabular-nums"
          style={{ backgroundColor: accent.pillBg, borderColor: accent.pillBorder, color: accent.pillText }}
        >
          {records.length} record{records.length !== 1 ? 's' : ''}
        </span>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-4 py-2 rounded-lg transition-all hover:opacity-90 active:scale-[0.98] cursor-pointer"
          style={primaryBtnStyle}
        >
          <Plus className="w-3.5 h-3.5" />
          New Aadhaar
        </button>
      }
    >
      <div className="max-w-[1040px] mx-auto px-5 md:px-8 py-7 flex flex-col gap-6 studio-fade-in">

        {/* Page Intro */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] mb-1.5" style={{ color: textMuted }}>
              Local Device Archive
            </p>
            <h1 className="text-[28px] md:text-[32px] font-light leading-tight tracking-tight" style={{ color: textPrimary }}>
              Saved{' '}
              <span
                className="italic"
                style={{ fontFamily: "'Noto Serif', 'Playfair Display', Georgia, serif" }}
              >
                Records
              </span>
            </h1>
          </div>

          {records.length > 0 && (
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: textMuted }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name or digits..."
                  className="w-full rounded-xl pl-9 pr-8 py-2 text-[13px] border outline-none transition-all"
                  style={inputStyle}
                  onFocus={(e) => Object.assign(e.target.style, focusStyle)}
                  onBlur={(e) => Object.assign(e.target.style, { borderColor: inputStyle.borderColor, boxShadow: 'none' })}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded cursor-pointer"
                    style={{ color: textMuted }}
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3.5 py-2 rounded-xl border transition-all hover:opacity-85 shrink-0 cursor-pointer"
                style={{ backgroundColor: dangerBg, borderColor: dangerBorder, color: dangerText }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Empty State / Records List */}
        {records.length === 0 ? (
          <div
            className="rounded-2xl border py-24 px-6 flex flex-col items-center justify-center text-center backdrop-blur-md"
            style={{
              backgroundColor: cardBg,
              borderColor: border,
              boxShadow: d ? '0 10px 40px rgba(0,0,0,0.35)' : '0 8px 32px rgba(15,15,15,0.05)',
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 border"
              style={{ backgroundColor: accent.pillBg, borderColor: accent.pillBorder, color: accent.pillText }}
            >
              <FileText className="w-6 h-6" strokeWidth={1.6} />
            </div>
            <h2
              className="text-[22px] font-light mb-2"
              style={{ color: textPrimary, fontFamily: "'Noto Serif', 'Playfair Display', Georgia, serif" }}
            >
              No saved records yet
            </h2>
            <p className="text-[13px] mb-7 max-w-sm leading-relaxed" style={{ color: textMuted }}>
              Aadhaar cards you export as PDF are automatically indexed on this browser for quick editing and re-downloading.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="inline-flex items-center gap-2 text-[12px] font-semibold px-5 py-2.5 rounded-xl transition-all hover:opacity-90 active:scale-[0.98] cursor-pointer"
              style={primaryBtnStyle}
            >
              <Plus className="w-3.5 h-3.5" />
              Create First Aadhaar
            </button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div
            className="rounded-2xl border py-16 px-6 text-center backdrop-blur-md"
            style={{ backgroundColor: cardBg, borderColor: border }}
          >
            <p className="text-[14px] font-medium mb-1" style={{ color: textPrimary }}>
              No matches for "{searchQuery}"
            </p>
            <p className="text-[12px]" style={{ color: textMuted }}>
              Try searching by a different name or the last 4 digits.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredRecords.map((record) => {
              const av = avatarPalette(record.name);
              return (
                <div key={record.id}>
                  {deleteConfirm === record.id ? (
                    <div
                      className="rounded-2xl border px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                      style={{ backgroundColor: dangerBg, borderColor: dangerBorder }}
                    >
                      <div>
                        <p className="text-[13px] font-semibold" style={{ color: dangerText }}>
                          Remove this record permanently?
                        </p>
                        <p className="text-[12px] mt-0.5" style={{ color: textSecondary }}>
                          <strong>{record.name}</strong> will be deleted from this device's local storage.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDeleteConfirm(null)}
                          className="text-[12px] font-medium px-4 py-2 rounded-lg border transition cursor-pointer"
                          style={secondaryBtnStyle}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(record.id)}
                          className="text-[12px] font-semibold px-4 py-2 rounded-lg text-white transition hover:opacity-90 cursor-pointer"
                          style={{ backgroundColor: '#DC2626' }}
                        >
                          Delete Record
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="rounded-2xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4 backdrop-blur-md transition-all duration-200"
                      style={{
                        backgroundColor: cardBg,
                        borderColor: border,
                        boxShadow: d ? '0 4px 20px rgba(0,0,0,0.28)' : '0 4px 16px rgba(15,15,15,0.035)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = borderStrong;
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = border;
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        {/* Monogram Avatar */}
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-[16px] font-light italic"
                          style={{
                            backgroundColor: d ? 'rgba(255,255,255,0.06)' : av.bg,
                            color: d ? av.bg : av.text,
                            fontFamily: "'Noto Serif', 'Playfair Display', Georgia, serif",
                            border: `1px solid ${d ? 'rgba(255,255,255,0.08)' : 'rgba(15,15,15,0.06)'}`,
                          }}
                        >
                          {(record.name || '?').charAt(0).toUpperCase()}
                        </div>

                        {/* Metadata */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="text-[14px] font-semibold tracking-tight truncate" style={{ color: textPrimary }}>
                              {record.name || '—'}
                            </span>
                            <span
                              className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border tabular-nums"
                              style={{
                                backgroundColor: d ? 'rgba(255,255,255,0.04)' : 'rgba(15,15,15,0.04)',
                                borderColor: border,
                                color: textSecondary,
                              }}
                            >
                              {maskAadhaar(record.aadhaarNo)}
                            </span>
                            {record.gender && record.gender !== 'GENDER' && (
                              <span className="text-[11px]" style={{ color: textMuted }}>
                                {record.gender}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1.5 flex-wrap text-[11px]" style={{ color: textMuted }}>
                            {record.dob && (
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Calendar className="w-3 h-3" />
                                {record.dob}
                              </span>
                            )}
                            <span className="tabular-nums">
                              Saved {formatDate(record.downloadedAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Row Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEdit(record)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3.5 py-2 rounded-lg transition-all hover:opacity-85 cursor-pointer"
                          style={secondaryBtnStyle}
                          title="Edit"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => onRedownload(record)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3.5 py-2 rounded-lg transition-all hover:opacity-90 cursor-pointer"
                          style={primaryBtnStyle}
                          title="Download Again"
                        >
                          <Download className="w-3 h-3" />
                          Open &amp; Export
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteConfirm(record.id)}
                          className="inline-flex items-center justify-center p-2 rounded-lg border transition-all hover:opacity-85 cursor-pointer"
                          style={{ backgroundColor: dangerBg, borderColor: dangerBorder, color: dangerText }}
                          title="Delete"
                          aria-label="Delete record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudioShell>
  );
};

export default GeneratedAadhaarPage;
