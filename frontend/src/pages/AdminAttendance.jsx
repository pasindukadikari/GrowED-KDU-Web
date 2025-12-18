import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth.js';
import { post } from '../utils/api.js';
import './AdminAttendance.css';

export default function AdminAttendance() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  React.useEffect(() => {
    const navbar = document.querySelector('header');
    const footer = document.querySelector('footer');
    
    if (navbar) navbar.classList.add('hidden-navbar');
    if (footer) footer.classList.add('hidden-footer');
    
    return () => {
      if (navbar) navbar.classList.remove('hidden-navbar');
      if (footer) footer.classList.remove('hidden-footer');
    };
  }, []);

  const handleDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.type === 'dragenter' || event.type === 'dragover') {
      setDragActive(true);
    } else if (event.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      const droppedFile = event.dataTransfer.files[0];
      const validation = validateFile(droppedFile);
      if (!validation.valid) {
        setError(validation.error);
        setFile(null);
        return;
      }
      setFile(droppedFile);
      setError('');
      setResult(null);
      setPreview(null);
    }
  };

  const validateFile = (file) => {
    if (!file) {
      return { valid: false, error: 'No file selected' };
    }
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      return { valid: false, error: `File size exceeds 50MB limit. Your file: ${(file.size / 1024 / 1024).toFixed(2)}MB` };
    }
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    const fileName = file.name.toLowerCase();
    const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
    if (!allowedExtensions.includes(fileExtension)) {
      return {
        valid: false,
        error: `Invalid file type: "${fileExtension || 'no extension'}". Supported: CSV, XLSX, XLS`
      };
    }
    return { valid: true };
  };

  const handleChange = (event) => {
    event.preventDefault();
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      const validation = validateFile(selectedFile);
      if (!validation.valid) {
        setError(validation.error);
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError('');
      setResult(null);
      setPreview(null);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handlePreview = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    // Debug: Check file info
    console.log('File info:', {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified
    });

    setLoading(true);
    setError('');
    setPreview(null);

    try {
      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4001';
      const formData = new FormData();
      formData.append('file', file);

      // Debug: Log FormData contents
      console.log('FormData entries:', Array.from(formData.entries()));

      const response = await fetch(`${API_BASE}/api/admin/attendance/preview`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to preview file');
        return;
      }

      setPreview(data);
    } catch (error) {
      setError(`Preview failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    console.log('🚀 handleImport called with file:', file.name);
    setLoading(true);
    setError('');

    try {
      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4001';
      console.log('📤 Sending to API:', `${API_BASE}/api/admin/attendance/import`);
      
      const formData = new FormData();
      formData.append('file', file);
      console.log('📦 FormData prepared, file size:', file.size);

      const response = await fetch(`${API_BASE}/api/admin/attendance/import`, {
        method: 'POST',
        body: formData
      });

      console.log('📥 Response received, status:', response.status);
      const data = await response.json();
      console.log('✅ Response data:', data);

      if (!response.ok) {
        setError(data.error || 'Import failed');
        if (data.details) {
          setResult({
            success: false,
            ...data.details
          });
        }
        return;
      }

      setResult(data);
      setFile(null);
      setPreview(null);
      console.log('✨ Import successful!');
    } catch (error) {
      console.error('❌ Import error:', error);
      setError(`Import failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError('');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/back2.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/85 to-slate-950/95" />

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img
              src="/img/logo white.png"
              alt="GrowED KDU"
              className="h-10 w-auto drop-shadow-xl"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-2xl font-semibold text-white">Attendance management</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center justify-center size-11 rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/20"
              title="Back to dashboard"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/50 bg-rose-500/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.28em] text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
        <section className="grid gap-8 lg:grid-cols-[1fr_1.2fr] items-start">
          <aside className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10 p-8 backdrop-blur-xl">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-2xl font-semibold">
                  AI
                </span>
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-white/70">Attendance</p>
                  <h1 className="text-2xl font-semibold text-white">GrowED KDU · Admin workspace</h1>
                </div>
              </div>

              <p className="text-slate-200 leading-relaxed">
                Upload your attendance data using a 4-column format: Student ID, Module Code, Date, and Status. The system will validate and update records automatically.
              </p>

              <div className="space-y-4 rounded-2xl bg-white/10 p-6">
                <h2 className="text-lg font-semibold text-white">File Format</h2>
                <ul className="space-y-3 text-sm text-slate-200">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span><code className="text-white/90">Student ID</code> - Unique student identifier (e.g., D/BIT/24/0001)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-orange-300" />
                    <span><code className="text-white/90">Module Code</code> - Course code (e.g., IT11012)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-sky-300" />
                    <span><code className="text-white/90">Date</code> - Attendance date (YYYY-MM-DD)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-purple-300" />
                    <span><code className="text-white/90">Status</code> - Percentage</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-white/10 p-6 text-sm text-slate-200">
                <h3 className="text-white font-semibold mb-2">Tips</h3>
                <ul className="space-y-2 text-xs">
                  <li>✓ Supports CSV and XLSX files</li>
                  <li>✓ Column headers are flexible (case-insensitive)</li>
                  <li>✓ Invalid records are reported but won't block valid ones</li>
                  <li>✓ Duplicate records will be updated automatically</li>
                </ul>
              </div>
            </div>
          </aside>

          <article className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10 backdrop-blur-xl p-8 shadow-2xl">
            <header className="space-y-3 mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">Import workspace</p>
              <h2 className="text-2xl font-semibold text-white">Upload attendance records</h2>
              <p className="text-white/70 text-sm">
                Drag files here, browse from your device, or upload to preview and validate data before importing.
              </p>
            </header>

            <form className="space-y-6">
              <div
                className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition ${
                  dragActive ? 'border-indigo-500 bg-indigo-500/20' : 'border-white/30 bg-white/5'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/30 text-white shadow">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v13m0 0l-4-4m4 4l4-4M4 19h16" />
                  </svg>
                </div>

                {file ? (
                  <div className="mt-4 space-y-2">
                    <p className="text-white font-medium">File selected: {file.name}</p>
                    <p className="text-xs text-white/60">{(file.size / 1024).toFixed(2)} KB</p>
                    <button
                      type="button"
                      className="text-sm font-medium text-rose-300 hover:text-rose-200"
                      onClick={() => setFile(null)}
                    >
                      Change file
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-1 text-white/60">
                    <p className="text-white font-semibold">Drag & drop your files</p>
                    <p className="text-xs">Supported: .csv · .xlsx · .xls</p>
                  </div>
                )}

                <div className="mt-5 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    className="rounded-full bg-indigo-600 px-6 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
                    onClick={handleButtonClick}
                  >
                    Browse files
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleChange}
                  accept=".csv,.xlsx,.xls"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                  <p className="font-semibold">⚠ Error</p>
                  <p>{error}</p>
                </div>
              )}

              {preview && (
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-blue-200">✓ Preview</p>
                    <p className="text-xs text-blue-200/80 mt-1">Total rows: {preview.totalRows}</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-white/80">
                      <thead>
                        <tr className="border-b border-white/20">
                          <th className="px-2 py-2 text-left">Student ID</th>
                          <th className="px-2 py-2 text-left">Module</th>
                          <th className="px-2 py-2 text-left">Date</th>
                          <th className="px-2 py-2 text-left">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.preview?.map((row, idx) => (
                          <tr key={idx} className="border-b border-white/10">
                            <td className="px-2 py-2">{row.studentId}</td>
                            <td className="px-2 py-2">{row.moduleCode}</td>
                            <td className="px-2 py-2">{row.date}</td>
                            <td className="px-2 py-2">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                row.status === 'PRESENT' ? 'bg-emerald-500/30 text-emerald-300' :
                                row.status === 'ABSENT' ? 'bg-rose-500/30 text-rose-300' :
                                'bg-orange-500/30 text-orange-300'
                              }`}>
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {result && (
                <div className={`rounded-xl border p-4 space-y-4 ${
                  result.success
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-rose-500/30 bg-rose-500/10'
                }`}>
                  <div>
                    <p className={`text-sm font-semibold ${
                      result.success ? 'text-emerald-200' : 'text-rose-200'
                    }`}>
                      {result.success ? '✓ Import Successful' : '✗ Import Report'}
                    </p>
                    <p className={`text-xs mt-1 ${
                      result.success ? 'text-emerald-200/80' : 'text-rose-200/80'
                    }`}>
                      {result.summary?.message || result.message}
                    </p>
                  </div>
                  {result.summary && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white/10 rounded p-2">
                        <p className="text-white/60">Total Rows</p>
                        <p className="text-lg font-bold text-white">{result.summary.totalRows}</p>
                      </div>
                      <div className="bg-white/10 rounded p-2">
                        <p className="text-white/60">Imported</p>
                        <p className="text-lg font-bold text-emerald-300">{result.summary.imported}</p>
                      </div>
                      <div className="bg-white/10 rounded p-2">
                        <p className="text-white/60">Failed</p>
                        <p className="text-lg font-bold text-rose-300">{result.summary.failed}</p>
                      </div>
                      <div className="bg-white/10 rounded p-2">
                        <p className="text-white/60">Updated</p>
                        <p className="text-lg font-bold text-blue-300">{result.summary.duplicatesUpdated}</p>
                      </div>
                    </div>
                  )}
                  {result.details?.invalidRecords && result.details.invalidRecords.length > 0 && (
                    <div className="bg-black/30 rounded p-2 text-xs max-h-48 overflow-y-auto">
                      <p className="text-white/70 font-semibold mb-2">Validation Errors:</p>
                      {result.details.invalidRecords.map((err, idx) => (
                        <p key={idx} className="text-rose-300 text-xs mb-1">
                          Row {err.rowNumber}: {err.errors}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end pt-4">
                <button
                  type="button"
                  className="rounded-full border border-white/20 bg-white/10 px-6 py-2 text-sm font-medium text-white/80 hover:bg-white/20 transition"
                  onClick={handleReset}
                >
                  Clear
                </button>
                {!result && file && (
                  <button
                    type="button"
                    onClick={handlePreview}
                    disabled={loading}
                    className="rounded-full bg-blue-600 px-8 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {loading ? 'Loading...' : 'Preview'}
                  </button>
                )}
                {file && (
                  <button
                    type="button"
                    onClick={handleImport}
                    disabled={loading}
                    className="rounded-full bg-indigo-600 px-8 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50"
                  >
                    {loading ? 'Importing...' : 'Import'}
                  </button>
                )}
              </div>
            </form>
          </article>
        </section>
      </main>
    </div>
  );
}