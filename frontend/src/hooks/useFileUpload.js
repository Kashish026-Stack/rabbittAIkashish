import { useState, useRef, useCallback } from 'react';

const ALLOWED_EXTENSIONS = ['csv', 'xlsx', 'xls'];
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

export function useFileUpload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const parseCSVPreview = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split('\n').filter(Boolean);
      if (lines.length < 2) return;

      const headers = lines[0].split(',').map((h) => h.trim());
      const rows = lines.slice(1, 6).map((line) =>
        line.split(',').map((cell) => cell.trim())
      );
      setPreview({ headers, rows, totalRows: lines.length - 1 });
    };
    reader.readAsText(file.slice(0, 8192)); // read first 8KB only
  };

  const validateAndSet = useCallback((f) => {
    const ext = f.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError('Invalid file type. Please upload a .csv or .xlsx file.');
      return false;
    }
    if (f.size > MAX_SIZE) {
      setError('File too large. Maximum size is 10 MB.');
      return false;
    }
    setFile(f);
    setError('');
    setPreview(null);

    if (ext === 'csv') {
      parseCSVPreview(f);
    }

    return true;
  }, []);

  const removeFile = useCallback(() => {
    setFile(null);
    setError('');
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return {
    file,
    preview,
    error,
    fileInputRef,
    validateAndSet,
    removeFile,
    formatSize,
  };
}
