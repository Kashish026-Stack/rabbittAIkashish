import { useCallback } from 'react';

export default function UploadZone({
  file,
  preview,
  fileInputRef,
  dragging,
  setDragging,
  validateAndSet,
  removeFile,
  formatSize,
  disabled,
}) {
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    if (!disabled) setDragging(true);
  }, [disabled, setDragging]);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
  }, [setDragging]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled && e.dataTransfer.files[0]) {
      validateAndSet(e.dataTransfer.files[0]);
    }
  }, [disabled, setDragging, validateAndSet]);

  return (
    <div className="upload-section">
      <div
        className={`upload-zone ${dragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        aria-label="Upload file"
        id="upload-zone"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files[0]) validateAndSet(e.target.files[0]);
          }}
          id="file-input"
          disabled={disabled}
        />

        {file ? (
          <div className="file-selected">
            <div className="file-icon-success">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </div>
            <div className="file-meta">
              <span className="file-name">{file.name}</span>
              <span className="file-size">{formatSize(file.size)}</span>
            </div>
            <button
              type="button"
              className="file-remove"
              onClick={(e) => { e.stopPropagation(); removeFile(); }}
              title="Remove file"
              id="remove-file-btn"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        ) : (
          <div className="upload-placeholder">
            <div className="upload-icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <p className="upload-title">Drop your file here</p>
            <p className="upload-subtitle">or click to browse · CSV, XLSX up to 10 MB</p>
          </div>
        )}
      </div>

      {/* Data Preview */}
      {preview && (
        <div className="data-preview">
          <div className="preview-header">
            <span className="preview-label">Preview</span>
            <span className="preview-count">{preview.totalRows} rows detected</span>
          </div>
          <div className="preview-table-wrapper">
            <table className="preview-table">
              <thead>
                <tr>
                  {preview.headers.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
