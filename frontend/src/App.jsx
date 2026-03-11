import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import StepIndicator from './components/StepIndicator';
import UploadZone from './components/UploadZone';
import StatusCard from './components/StatusCard';
import ReportView from './components/ReportPreview';
import SettingsPanel from './components/SettingsPanel';
import { loadSettings } from './utils/settingsStorage';
import { useFileUpload } from './hooks/useFileUpload';

// In Docker/production, VITE_API_URL is "" so all /api/* calls are
// relative and handled by the nginx proxy.  In local dev (npm run dev),
// Vite's proxy config forwards /api/* to localhost:4000 transparently,
// so we also use a relative base — no explicit URL needed either way.
const API_URL = import.meta.env.VITE_API_URL || '';

function App() {
  const { file, preview, error: fileError, fileInputRef, validateAndSet, removeFile, formatSize } = useFileUpload();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [report, setReport] = useState('');
  const [dragging, setDragging] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [serverConfig, setServerConfig] = useState(null);

  // Fetch server config on mount
  useEffect(() => {
    fetch(`${API_URL}/api/config`)
      .then((r) => r.json())
      .then(setServerConfig)
      .catch(() => setServerConfig({ providers: [], defaultProvider: null, requiresUserKey: true, availableModels: {} }));
  }, []);

  // Auto-open settings if server has no keys and user has no saved settings
  useEffect(() => {
    if (serverConfig?.requiresUserKey) {
      const saved = loadSettings();
      if (!saved.apiKey) {
        setSettingsOpen(true);
      }
    }
  }, [serverConfig]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!file || !email) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('uploading');
    setMessage('');
    setReport('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('email', email);

      // Include AI settings from localStorage
      const settings = loadSettings();
      if (settings.provider) formData.append('aiProvider', settings.provider);
      // Only send the user key if they explicitly chose "Use My Key" (not ENV key)
      if (settings.apiKey && !settings.useEnvKey) formData.append('aiApiKey', settings.apiKey);
      if (settings.model) formData.append('aiModel', settings.model);

      const res = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      setStatus('success');
      setMessage(data.message || `Report sent to ${email}`);
      setReport(data.report || '');
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'Network error. Please check your connection.');
    }
  }, [file, email]);

  const handleNewReport = useCallback(() => {
    setStatus('idle');
    setMessage('');
    setReport('');
    removeFile();
    setEmail('');
  }, [removeFile]);

  const isDisabled = !file || !email || status === 'uploading';
  const currentStep = !file ? 1 : status === 'success' ? 3 : 2;
  const needsSetup = serverConfig?.requiresUserKey && !loadSettings().apiKey;
  const showReport = status === 'success' && report;

  return (
    <div className="app">
      <Header onSettingsClick={() => setSettingsOpen(true)} />

      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        serverConfig={serverConfig}
      />

      {showReport ? (
        <ReportView
          report={report}
          fileName={file?.name}
          email={email}
          message={message}
          onNewReport={handleNewReport}
        />
      ) : (
        <main className="main">
          {/* Hero */}
          <section className="hero">
            <h1>
              Turn Raw Data Into
              <br />
              <span className="hero-accent">Executive Insights</span>
            </h1>
            <p className="hero-sub">
              Upload your sales data. AI generates a professional narrative report and delivers it straight to your inbox.
            </p>
          </section>

          {/* Setup banner */}
          {needsSetup && (
            <div className="setup-banner" onClick={() => setSettingsOpen(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              <span>Configure your AI provider to get started</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
          )}

          {/* Steps */}
          <StepIndicator currentStep={currentStep} />

          {/* Card */}
          <form className="card" onSubmit={handleSubmit}>
            <UploadZone
              file={file}
              preview={preview}
              fileInputRef={fileInputRef}
              dragging={dragging}
              setDragging={setDragging}
              validateAndSet={validateAndSet}
              removeFile={removeFile}
              formatSize={formatSize}
              disabled={status === 'uploading'}
            />

            {fileError && <p className="field-error">{fileError}</p>}

            {/* Email Input */}
            <div className="form-group">
              <label htmlFor="email-input">Recipient Email</label>
              <div className="input-wrapper">
                <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input
                  type="email"
                  id="email-input"
                  className="form-input"
                  placeholder="analyst@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={status === 'uploading'}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Submit */}
            <button type="submit" className="submit-btn" disabled={isDisabled} id="submit-btn">
              {status === 'uploading' ? (
                <>
                  <div className="spinner" />
                  Generating Report…
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                  Generate &amp; Send Report
                </>
              )}
            </button>

            {/* Status */}
            <StatusCard status={status} message={message} />
          </form>
        </main>
      )}

      {!showReport && (
        <footer className="footer">
          <p>Built with AI — RabbitAI Sales Intelligence Engine</p>
        </footer>
      )}
    </div>
  );
}

export default App;

