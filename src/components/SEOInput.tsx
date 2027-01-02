import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Code2,
  FileText,
  Globe2,
  Loader2,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AnalysisMethod } from '../types/seo';
import { validateHtmlFile } from '../utils/htmlParser';

export interface SeoInputError {
  type: 'validation' | 'cors' | 'blocked' | 'network' | 'http' | 'not-html' | 'empty' | 'timeout' | 'aborted' | 'parse';
  message: string;
}

interface SEOInputProps {
  method: AnalysisMethod;
  loading: boolean;
  error: SeoInputError | null;
  onMethodChange: (method: AnalysisMethod) => void;
  onAnalyzeUrl: (url: string) => void;
  onAnalyzeFile: (file: File) => void;
  onAnalyzePaste: (html: string, referenceUrl?: string) => void;
  onClearError: () => void;
}

export default function SEOInput({
  method,
  loading,
  error,
  onMethodChange,
  onAnalyzeUrl,
  onAnalyzeFile,
  onAnalyzePaste,
  onClearError,
}: SEOInputProps) {
  const [urlValue, setUrlValue] = useState('');
  const [pasteHtml, setPasteHtml] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUrlSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAnalyzeUrl(urlValue);
  };

  const handlePasteSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAnalyzePaste(pasteHtml, referenceUrl.trim() || undefined);
  };

  const handleFileChosen = (file: File | null) => {
    setFileError(null);
    onClearError();
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const validation = validateHtmlFile(file);
    if (!validation.ok) {
      setSelectedFile(null);
      setFileError(validation.error ?? 'Invalid file.');
      return;
    }
    setSelectedFile(file);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    handleFileChosen(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFileChosen(file);
  };

  const handleAnalyzeSelectedFile = () => {
    if (!selectedFile) {
      setFileError('Please select an .html or .htm file first.');
      return;
    }
    onAnalyzeFile(selectedFile);
  };

  const currentError = error;

  return (
    <div className="seo-card p-5 sm:p-6">
      {/* URL Input Panel */}
      {method === 'url' && (
        <div role="tabpanel" id="method-panel-url" aria-labelledby="method-tab-url">
          <form onSubmit={handleUrlSubmit} noValidate className="space-y-3">
            <label
              htmlFor="seo-url-input"
              className="block text-sm font-semibold text-[var(--seo-text)]"
            >
              Website URL
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Globe2
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--seo-muted)]"
                />
                <input
                  id="seo-url-input"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  value={urlValue}
                  onChange={(e) => {
                    setUrlValue(e.target.value);
                    if (error) onClearError();
                  }}
                  placeholder="https://example.com"
                  aria-invalid={currentError?.type === 'validation'}
                  disabled={loading}
                  className="w-full rounded-xl border border-black/15 bg-[var(--seo-bg)] py-3 pl-10 pr-4 text-sm text-[var(--seo-text)] placeholder:text-[var(--seo-muted)]/80 focus:border-[#e4422d]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-[#e4422d] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c63522] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                    <span>Analyzing…</span>
                  </>
                ) : (
                  <>
                    <Search size={17} aria-hidden="true" />
                    <span>Analyze Website</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Upload HTML File Panel */}
      {method === 'file' && (
        <div role="tabpanel" id="method-panel-file" aria-labelledby="method-tab-file" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[var(--seo-text)]">
              Upload Saved HTML File
            </span>
            <span className="text-xs text-[var(--seo-muted)]">Max size: 5 MB (.html, .htm)</span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Upload HTML file dropzone"
            className={[
              'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition',
              isDragging
                ? 'border-[#e4422d] bg-[#e4422d]/8'
                : 'border-black/15 bg-[var(--seo-bg)] hover:border-[#e4422d]/60',
            ].join(' ')}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".html,.htm,.xhtml,text/html"
              onChange={handleFileInputChange}
              className="hidden"
              aria-hidden="true"
            />
            <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#e4422d]/12 text-[#e4422d]">
              {selectedFile ? <FileText size={22} aria-hidden="true" /> : <Upload size={22} aria-hidden="true" />}
            </span>
            {selectedFile ? (
              <>
                <p className="text-sm font-semibold text-[var(--seo-text)]">{selectedFile.name}</p>
                <p className="mt-1 text-xs text-[var(--seo-muted)]">
                  {(selectedFile.size / 1024).toFixed(1)} KB — Click to choose a different file
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-[var(--seo-text)]">
                  Drag &amp; drop an HTML file here, or click to browse
                </p>
                <p className="mt-1 text-xs text-[var(--seo-muted)]">
                  Tip: Open any webpage and press Ctrl+S (Cmd+S on Mac) to save its HTML. Files never leave your browser.
                </p>
              </>
            )}
          </div>

          {fileError && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            {selectedFile && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setFileError(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/15 bg-transparent px-4 py-2.5 text-xs font-semibold text-[var(--seo-muted)] hover:text-[var(--seo-text)]"
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleAnalyzeSelectedFile}
              disabled={loading || !selectedFile}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-[#e4422d] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c63522] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  <span>Parsing HTML…</span>
                </>
              ) : (
                <>
                  <Search size={16} aria-hidden="true" />
                  <span>Analyze HTML File</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Paste HTML Source Panel */}
      {method === 'paste' && (
        <div role="tabpanel" id="method-panel-paste" aria-labelledby="method-tab-paste">
          <form onSubmit={handlePasteSubmit} noValidate className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="seo-paste-input" className="text-sm font-semibold text-[var(--seo-text)]">
                Paste Raw HTML Source
              </label>
              <span className="text-xs text-[var(--seo-muted)]">
                {pasteHtml.length.toLocaleString()} chars · Parsed safely via DOMParser (no scripts run)
              </span>
            </div>
            <textarea
              id="seo-paste-input"
              rows={8}
              value={pasteHtml}
              onChange={(e) => {
                setPasteHtml(e.target.value);
                if (error) onClearError();
              }}
              placeholder="<!doctype html>&#10;<html lang=&quot;en&quot;>&#10;  <head>&#10;    <title>My Website</title>&#10;    ...&#10;  </head>&#10;  <body>...</body>&#10;</html>"
              disabled={loading}
              className="seo-code-block w-full rounded-xl border border-black/15 bg-[var(--seo-bg)] p-3.5 text-[var(--seo-text)] placeholder:text-[var(--seo-muted)]/70 focus:border-[#e4422d]"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor="seo-ref-url" className="mb-1 block text-xs font-medium text-[var(--seo-muted)]">
                  Optional Page URL (for accurate internal vs. external link classification)
                </label>
                <input
                  id="seo-ref-url"
                  type="url"
                  value={referenceUrl}
                  onChange={(e) => setReferenceUrl(e.target.value)}
                  placeholder="https://example.com/page"
                  disabled={loading}
                  className="w-full rounded-xl border border-black/15 bg-[var(--seo-bg)] px-3.5 py-2.5 text-sm text-[var(--seo-text)] placeholder:text-[var(--seo-muted)]/70"
                />
              </div>
              <div className="flex items-center gap-2">
                {pasteHtml && (
                  <button
                    type="button"
                    onClick={() => {
                      setPasteHtml('');
                      setReferenceUrl('');
                      onClearError();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/15 bg-transparent px-4 py-2.5 text-xs font-semibold text-[var(--seo-muted)] hover:text-[var(--seo-text)]"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-[#e4422d] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c63522] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      <span>Analyzing…</span>
                    </>
                  ) : (
                    <>
                      <Code2 size={16} aria-hidden="true" />
                      <span>Analyze HTML</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Honest Error & Fallback Guidance Panel */}
      {currentError && (
        <div
          role="alert"
          aria-live="assertive"
          className={[
            'mt-4 rounded-xl border p-4 text-sm',
            currentError.type === 'cors' || currentError.type === 'blocked'
              ? 'border-amber-300 bg-amber-50 text-amber-950'
              : 'border-red-300 bg-red-50 text-red-900',
          ].join(' ')}
        >
          <div className="flex items-start gap-2.5">
            {currentError.type === 'cors' || currentError.type === 'blocked' ? (
              <ShieldAlert size={19} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
            ) : (
              <AlertCircle size={19} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-semibold">
                {currentError.type === 'cors'
                  ? 'Direct Browser Retrieval Blocked by CORS'
                  : currentError.type === 'blocked'
                    ? 'Target Website Blocked Automated Retrieval'
                    : 'Unable to Analyze HTML'}
              </p>
              <p className="text-xs leading-relaxed opacity-90">{currentError.message}</p>
              {(currentError.type === 'cors' ||
                currentError.type === 'blocked' ||
                currentError.type === 'timeout' ||
                currentError.type === 'network' ||
                currentError.type === 'http') && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onMethodChange('file')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/40 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-amber-100/70"
                  >
                    <Upload size={13} aria-hidden="true" />
                    <span>Upload HTML File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMethodChange('paste')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/40 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-amber-100/70"
                  >
                    <Code2 size={13} aria-hidden="true" />
                    <span>Paste HTML Source</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
