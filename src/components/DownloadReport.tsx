import { useState } from 'react';
import { CheckCircle2, Download, FileDown, Loader2 } from 'lucide-react';
import type { SeoAnalysisResult } from '../types/seo';
import { generateSeoPdfReport } from '../services/reportGenerator';

interface DownloadReportProps {
  result: SeoAnalysisResult;
}

export default function DownloadReport({ result }: DownloadReportProps) {
  const [generating, setGenerating] = useState(false);
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = () => {
    setGenerating(true);
    setError(null);
    setDownloadedFile(null);

    try {
      const fileName = generateSeoPdfReport(result);
      setDownloadedFile(fileName);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not generate PDF: ${err.message}`
          : 'An unexpected error occurred while creating the PDF report.'
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <section
      className="seo-card flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6"
      aria-labelledby="download-report-heading"
    >
      <div className="flex items-start gap-3.5">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e4422d]/12 text-[#e4422d]">
          <FileDown size={22} aria-hidden="true" />
        </span>
        <div>
          <h2 id="download-report-heading" className="text-lg font-bold text-[var(--seo-text)]">
            Download Your Branded PDF Report
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--seo-muted)]">
            Export your overall score, category breakdown, prioritized issues, recommendations, and analysis limitations as a clean PDF—generated directly in your browser.
          </p>
          {downloadedFile && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-green-700">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Downloaded {downloadedFile}</span>
            </p>
          )}
          {error && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownload}
        disabled={generating}
        className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-[#26221e] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e4422d] disabled:opacity-60 sm:w-auto"
      >
        {generating ? (
          <>
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            <span>Creating PDF…</span>
          </>
        ) : (
          <>
            <Download size={16} aria-hidden="true" />
            <span>Download PDF Report</span>
          </>
        )}
      </button>
    </section>
  );
}
