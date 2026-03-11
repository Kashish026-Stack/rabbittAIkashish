import { useState, useEffect } from 'react';
import { loadSettings, saveSettings, clearSettings } from '../utils/settingsStorage';

export default function SettingsPanel({ isOpen, onClose, serverConfig }) {
  const [provider, setProvider] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [useEnvKey, setUseEnvKey] = useState(false);
  const [model, setModel] = useState('');
  const [showKey, setShowKey] = useState(false);

  // Seed state from localStorage every time the panel opens
  useEffect(() => {
    if (isOpen) {
      const saved = loadSettings();
      setProvider(saved.provider || '');
      setApiKey(saved.apiKey || '');
      setUseEnvKey(saved.useEnvKey || false);
      setModel(saved.model || '');
      setShowKey(false);
    }
  }, [isOpen]);

  // When provider changes, reset model and key-source to avoid stale data
  const handleProviderChange = (p) => {
    setProvider(p);
    setModel('');
    // If new provider has a server key, default to using it
    const hasEnv = serverConfig?.providers?.includes(p);
    setUseEnvKey(hasEnv ? true : false);
    setApiKey('');
  };

  const handleSave = () => {
    // When using ENV key, model is locked server-side — don't save a model override
    const effectiveModel = (useEnvKey && providerEnvModel) ? '' : model;
    saveSettings({
      provider,
      apiKey: useEnvKey ? '' : apiKey,
      useEnvKey,
      model: effectiveModel,
    });
    onClose();
  };

  const handleClear = () => {
    clearSettings();
    setProvider('');
    setApiKey('');
    setUseEnvKey(false);
    setModel('');
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  const hasServerKeys = serverConfig?.providers?.length > 0;
  const models = serverConfig?.availableModels || {};
  const activeModels = models[provider] || [];
  const providerHasEnvKey = serverConfig?.providers?.includes(provider);

  // The model baked into the server ENV for this provider (e.g. GROQ_MODEL / GEMINI_MODEL)
  const providerEnvModel = (serverConfig?.envModels?.[provider]) || '';

  // When using ENV key AND server has a specific model set → lock the model
  const isModelLocked = useEnvKey && providerHasEnvKey && !!providerEnvModel;

  return (
    <>
      <div className="settings-backdrop" onClick={handleClose} />
      <div className="settings-panel" role="dialog" aria-label="Settings">
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="settings-close" onClick={handleClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="settings-body">
          {hasServerKeys && (
            <div className="settings-info">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="16" x2="12" y2="12"/>
                <line x1="12" y1="8" x2="12.01" y2="8"/>
              </svg>
              <span>
                Server has <strong>{serverConfig.providers.join(' & ')}</strong> configured.
                Override below or leave blank to use server defaults.
              </span>
            </div>
          )}

          {!hasServerKeys && (
            <div className="settings-warning">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <span>No AI keys on server. Please provide your API key below to use the app.</span>
            </div>
          )}

          {/* Provider */}
          <div className="settings-field">
            <label>AI Provider</label>
            <div className="settings-tabs">
              {['groq', 'gemini'].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`settings-tab ${provider === p ? 'active' : ''}`}
                  onClick={() => handleProviderChange(p)}
                >
                  {p === 'groq' ? 'Groq' : 'Gemini'}
                  {serverConfig?.providers?.includes(p) && (
                    <span className="tab-badge">ENV</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* API Key source toggle — only shown when provider has a server ENV key */}
          {provider && providerHasEnvKey && (
            <div className="settings-field">
              <label>API Key Source</label>
              <div className="settings-tabs">
                <button
                  type="button"
                  className={`settings-tab ${useEnvKey ? 'active' : ''}`}
                  onClick={() => { setUseEnvKey(true); setApiKey(''); setModel(''); }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  Use Server Key (ENV)
                </button>
                <button
                  type="button"
                  className={`settings-tab ${!useEnvKey ? 'active' : ''}`}
                  onClick={() => setUseEnvKey(false)}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
                  </svg>
                  Use My Key
                </button>
              </div>
              {useEnvKey && (
                <span className="field-hint env-key-hint">
                  ✓ Using the server-configured ENV key for {provider === 'groq' ? 'Groq' : 'Gemini'}.
                </span>
              )}
            </div>
          )}

          {/* API Key input — shown when no server key, or user chose "Use My Key" */}
          {provider && (!providerHasEnvKey || !useEnvKey) && (
            <div className="settings-field">
              <label>
                API Key
                {!providerHasEnvKey && (
                  <span className="label-hint">Required — no server key configured</span>
                )}
              </label>
              <div className="key-input-wrapper">
                <input
                  type={showKey ? 'text' : 'password'}
                  className="settings-input"
                  placeholder={`Enter your ${provider === 'groq' ? 'Groq' : 'Gemini'} API key`}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="key-toggle"
                  onClick={() => setShowKey(!showKey)}
                  aria-label={showKey ? 'Hide key' : 'Show key'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {showKey ? (
                      <>
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </>
                    ) : (
                      <>
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </>
                    )}
                  </svg>
                </button>
              </div>
              <span className="field-hint">
                {provider === 'groq'
                  ? 'Get a free key at console.groq.com'
                  : 'Get a key at aistudio.google.com'}
              </span>
            </div>
          )}

          {/* Model — locked display when using ENV key with a server-set model */}
          {provider && isModelLocked && (
            <div className="settings-field">
              <label>
                Model
                <span className="label-hint">Locked by server ENV</span>
              </label>
              <div className="model-locked">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <span className="model-locked-name">{providerEnvModel}</span>
                <span className="model-locked-badge">ENV</span>
              </div>
              <span className="field-hint">
                Switch to "Use My Key" to choose a different model.
              </span>
            </div>
          )}

          {/* Model — free dropdown when using own key OR ENV key with no model set */}
          {provider && !isModelLocked && activeModels.length > 0 && (
            <div className="settings-field">
              <label>Model</label>
              <select
                className="settings-select"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                <option value="">Default Recommended</option>
                {activeModels.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="settings-footer">
          <button type="button" className="settings-btn-secondary" onClick={handleClear}>
            Clear All
          </button>
          <button type="button" className="settings-btn-primary" onClick={handleSave}>
            Save Settings
          </button>
        </div>
      </div>
    </>
  );
}
