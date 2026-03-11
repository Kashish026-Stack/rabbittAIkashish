import { useState, useRef } from 'react';
import DOMPurify from 'dompurify';

export default function ReportView({ report, fileName, email, message, onNewReport }) {
  const [copied, setCopied] = useState(false);
  const contentRef = useRef(null);

  const sanitized = DOMPurify.sanitize(report);

  const generatedAt = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  const handleCopy = async () => {
    try {
      // Copy plain text version
      const el = contentRef.current;
      await navigator.clipboard.writeText(el?.innerText || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="report-page">
      {/* ── Top action bar ── */}
      <div className="report-topbar">
        <div className="report-topbar-inner">
          <button className="report-back-btn" onClick={onNewReport}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            New Report
          </button>

          <div className="report-topbar-actions">
            <button className="report-action-btn" onClick={handleCopy} title="Copy report text">
              {copied ? (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                  Copy
                </>
              )}
            </button>
            <button className="report-action-btn" onClick={handlePrint} title="Print report">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 6 2 18 2 18 9"/>
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                <rect x="6" y="14" width="12" height="8"/>
              </svg>
              Print
            </button>
          </div>
        </div>
      </div>

      {/* ── Report document ── */}
      <div className="report-document-wrap">
        <div className="report-document">
          {/* Document header */}
          <div className="report-doc-header">
            <div className="report-doc-title-row">
              <div className="report-doc-logo">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
              </div>
              <div>
                <div className="report-doc-brand">RabbitAI</div>
                <div className="report-doc-subtitle">Sales Intelligence Report</div>
              </div>
            </div>

            <div className="report-doc-meta">
              {fileName && (
                <div className="report-meta-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                  <span>{fileName}</span>
                </div>
              )}
              <div className="report-meta-item">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
                <span>{generatedAt}</span>
              </div>
              {email && (
                <div className="report-meta-item report-meta-sent">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                  <span>Sent to {email}</span>
                </div>
              )}
            </div>
            <div className="report-doc-divider" />
          </div>

          {/* Actual HTML report content */}
          <div
            className="report-body"
            ref={contentRef}
            dangerouslySetInnerHTML={{ __html: sanitized }}
          />

          {/* Document footer */}
          <div className="report-doc-footer">
            <span>Generated by RabbitAI Sales Intelligence Engine</span>
            <span className="report-doc-footer-dot">·</span>
            <span>{generatedAt}</span>
          </div>
        </div>
      </div>

      {/* Site footer */}
      <footer className="footer report-page-footer">
        <p>Built with AI — RabbitAI Sales Intelligence Engine</p>
      </footer>
    </div>
  );
}

