export default function StatusCard({ status, message }) {
  if (status === 'idle') return null;

  const configs = {
    uploading: {
      className: 'loading',
      icon: (
        <div className="status-spinner" />
      ),
      title: 'Analyzing Your Data',
      desc: 'AI is generating your sales report. This usually takes 10–30 seconds…',
    },
    success: {
      className: 'success',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
      ),
      title: 'Report Delivered',
      desc: message,
    },
    error: {
      className: 'error',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
      ),
      title: 'Something Went Wrong',
      desc: message,
    },
  };

  const config = configs[status];
  if (!config) return null;

  return (
    <div className={`status-card ${config.className}`} role="alert">
      <span className="status-icon">{config.icon}</span>
      <div className="status-body">
        <h4>{config.title}</h4>
        <p>{config.desc}</p>
      </div>
    </div>
  );
}
