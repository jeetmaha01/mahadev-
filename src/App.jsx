import React, { useState, useEffect } from 'react';
import PasswordGate, { isSessionValid } from './pages/PasswordGate';
import LandingPage from './pages/LandingPage';
import CreateAadhaarPage from './pages/CreateAadhaarPage';
import GeneratedAadhaarPage from './pages/GeneratedAadhaarPage';
import CreateVoterIdPage from './pages/voter/CreateVoterIdPage';
import CreateBirthCertificatePage from './pages/birthcertificate/CreateBirthCertificatePage';
import DisclaimerPage from './pages/DisclaimerPage';

function App() {
  // ── Password Gate ─────────────────────────────────────────────────────────
  const [isUnlocked, setIsUnlocked] = useState(false);

  // ── Disable Right-Click & DevTools shortcuts ──────────────────────────────
  useEffect(() => {
    const blockContext = (e) => e.preventDefault();
    const blockKeys = (e) => {
      // Block F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U (view source)
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['I','i','J','j','C','c'].includes(e.key)) ||
        (e.ctrlKey && ['U','u'].includes(e.key))
      ) {
        e.preventDefault();
        return false;
      }
    };
    document.addEventListener('contextmenu', blockContext);
    document.addEventListener('keydown', blockKeys);
    return () => {
      document.removeEventListener('contextmenu', blockContext);
      document.removeEventListener('keydown', blockKeys);
    };
  }, []);

  // Check sessionStorage on first render — skip in local dev so gate always shows
  useEffect(() => {
    if (!import.meta.env.DEV && isSessionValid()) setIsUnlocked(true);
  }, []);

  const handleUnlock = () => {
    setIsUnlocked(true);
    window.history.pushState({ page: 'home' }, '', '');
  };

  // Handle browser back/forward buttons
  useEffect(() => {
    // Replace the very first history entry with state, so going all the way
    // back still stays inside the app (never exits to browser homepage)
    window.history.replaceState({ page: 'home' }, '', window.location.href);

    const handlePopState = (e) => {
      const targetPage = e.state?.page || 'home';
      setPage(targetPage);
      setRedownloadData(null);
      setEditRecordId(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // ── App State ──────────────────────────────────────────────────────────────
  const [page, setPage] = useState('home');
  const [aadhaarFormData, setAadhaarFormData] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [redownloadData, setRedownloadData] = useState(null);
  const [editRecordId, setEditRecordId] = useState(null);

  // Normal navigation — pushes to browser history so back/forward buttons work
  const navigate = (destination, data = null) => {
    setRedownloadData(null);
    setEditRecordId(null);
    setPage(destination);
    window.history.pushState({ page: destination }, '', '');
    window.scrollTo(0, 0);
  };

  // Download Again — pre-fill form but no edit ID (will create new record on download)
  const handleRedownload = (record) => {
    setEditRecordId(null);
    setRedownloadData(record.formData);
    setPage('create');
    window.scrollTo(0, 0);
  };

  // Edit — pre-fill form AND store ID so download UPDATES that existing record
  const handleEdit = (record) => {
    setEditRecordId(record.id);
    setRedownloadData(record.formData);
    setPage('create');
    window.scrollTo(0, 0);
  };

  const createPageKey = redownloadData
    ? `${editRecordId || 'redownload'}-${redownloadData.aadhaarNo}-${redownloadData.name}`
    : 'fresh';

  // ── SECURE GATE — site does NOT render until password is correct ──────────
  if (!isUnlocked) return <PasswordGate onUnlock={handleUnlock} />;

  return (
    <>
      {page === 'home' && (
        <LandingPage onNavigate={navigate} darkMode={darkMode} setDarkMode={setDarkMode} />
      )}
      {page === 'create' && (
        <CreateAadhaarPage
          key={createPageKey}
          onNavigate={navigate}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          initialFormData={redownloadData}
          editRecordId={editRecordId}
        />
      )}
      {page === 'generated' && (
        <GeneratedAadhaarPage
          onNavigate={navigate}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onRedownload={handleRedownload}
          onEdit={handleEdit}
        />
      )}
      {page === 'create_voter' && (
        <CreateVoterIdPage
          onNavigate={navigate}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      )}
      {page === 'create_birth' && (
        <CreateBirthCertificatePage
          onNavigate={navigate}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      )}
      {page === 'disclaimer' && (
        <DisclaimerPage
          onNavigate={navigate}
          darkMode={darkMode}
        />
      )}
    </>
  );
}

export default App;
