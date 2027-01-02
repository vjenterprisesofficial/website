import { jsPDF } from 'jspdf';
import type { SeoAnalysisResult, Severity } from '../types/seo';

const BRAND_NAME = 'VJ Enterprises Digital Solutions';
const BRAND_WEBSITE = 'https://vjenterprisesdigitalsolutions.com/';

const COLORS = {
  coral: [228, 66, 45] as [number, number, number],
  gold: [247, 191, 69] as [number, number, number],
  ink: [38, 34, 30] as [number, number, number],
  muted: [102, 91, 81] as [number, number, number],
  surface: [255, 250, 240] as [number, number, number],
  border: [228, 214, 196] as [number, number, number],
  green: [21, 128, 61] as [number, number, number],
  amber: [180, 83, 9] as [number, number, number],
  red: [185, 28, 28] as [number, number, number],
  blue: [29, 78, 216] as [number, number, number],
};

function getSeverityColor(severity: Severity): [number, number, number] {
  if (severity === 'Critical') return COLORS.red;
  if (severity === 'Warning') return COLORS.amber;
  if (severity === 'Opportunity') return COLORS.blue;
  return COLORS.green;
}

function getBandColor(score: number): [number, number, number] {
  if (score >= 90) return COLORS.green;
  if (score >= 75) return [13, 148, 136];
  if (score >= 50) return COLORS.amber;
  return COLORS.red;
}

/**
 * Generates and downloads a branded PDF SEO analysis report directly in the browser.
 * No server or external API is involved.
 */
export function generateSeoPdfReport(result: SeoAnalysisResult): string {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 54;
  let y = 0;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = 44;
    }
  };

  // Top branded header banner
  doc.setFillColor(...COLORS.ink);
  doc.rect(0, 0, pageWidth, 108, 'F');
  doc.setFillColor(...COLORS.coral);
  doc.rect(0, 102, pageWidth, 6, 'F');
  doc.setFillColor(...COLORS.gold);
  doc.rect(0, 102, pageWidth * 0.35, 6, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(BRAND_NAME.toUpperCase(), margin, 34);

  doc.setFontSize(22);
  doc.text('Website SEO Analysis Report', margin, 62);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(235, 226, 215);
  const analyzedDate = new Date(result.source.fetchedAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  doc.text(`Generated: ${analyzedDate}   |   Source Method: ${result.source.method.toUpperCase()}`, margin, 84);

  y = 132;

  // Source details card
  doc.setFillColor(...COLORS.surface);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(margin, y, contentWidth, 56, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text('ANALYZED SOURCE', margin + 14, y + 19);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.ink);
  const sourceLabelLines = doc.splitTextToSize(result.source.label, contentWidth - 150);
  doc.text(sourceLabelLines[0] || result.source.label, margin + 14, y + 37);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  const kbSize = (result.source.htmlByteSize / 1024).toFixed(1);
  doc.text(`HTML Size: ${kbSize} KB`, pageWidth - margin - 14, y + 37, { align: 'right' });

  y += 74;

  // Overall score & summary strip
  const bandColor = getBandColor(result.score.totalScore);
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(margin, y, contentWidth, 92, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(...bandColor);
  doc.text(`${result.score.totalScore}`, margin + 22, y + 48);
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.muted);
  doc.text('/ 100', margin + (result.score.totalScore >= 100 ? 84 : 66), y + 48);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...bandColor);
  doc.text(result.score.band, margin + 22, y + 68);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...COLORS.muted);
  doc.text(
    'Estimated on-page SEO score based on available HTML (not a Google ranking score).',
    margin + 22,
    y + 82
  );

  // Right-side summary counts
  const statItems = [
    { label: 'Passed', value: result.score.counts.passed, color: COLORS.green },
    { label: 'Critical', value: result.score.counts.critical, color: COLORS.red },
    { label: 'Warnings', value: result.score.counts.warnings, color: COLORS.amber },
    { label: 'Opportunities', value: result.score.counts.opportunities, color: COLORS.blue },
  ];
  const statStartX = pageWidth - margin - 260;
  statItems.forEach((item, idx) => {
    const sx = statStartX + idx * 64;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...item.color);
    doc.text(String(item.value), sx + 22, y + 42, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(item.label, sx + 22, y + 57, { align: 'center' });
  });

  y += 116;

  // Category Breakdown section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...COLORS.ink);
  doc.text('Category Score Breakdown', margin, y);
  y += 14;

  for (const cat of result.score.categories) {
    ensureSpace(34);
    const barColor = getBandColor(cat.percentage);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.ink);
    doc.text(cat.label, margin, y + 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.muted);
    doc.text(`${cat.score} / ${cat.maxScore} (${cat.percentage}%)`, pageWidth - margin, y + 12, {
      align: 'right',
    });

    // Progress bar track
    const trackY = y + 18;
    doc.setFillColor(238, 232, 224);
    doc.roundedRect(margin, trackY, contentWidth, 7, 3, 3, 'F');
    const fillW = Math.max(0, (contentWidth * cat.percentage) / 100);
    if (fillW > 0) {
      doc.setFillColor(...barColor);
      doc.roundedRect(margin, trackY, fillW, 7, 3, 3, 'F');
    }
    y += 32;
  }

  y += 10;

  // Issues & Recommendations section
  ensureSpace(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...COLORS.ink);
  doc.text('Identified Issues & Recommendations', margin, y);
  y += 16;

  for (const issue of result.issues) {
    const expLines = doc.splitTextToSize(issue.explanation, contentWidth - 24);
    const recLines = doc.splitTextToSize(`Recommendation: ${issue.recommendation}`, contentWidth - 24);
    const whyLines = doc.splitTextToSize(`Why it matters: ${issue.whyItMatters}`, contentWidth - 24);
    const cardHeight = 32 + expLines.length * 11 + whyLines.length * 10.5 + recLines.length * 10.5 + 14;

    ensureSpace(Math.min(cardHeight + 8, 160));

    const sevColor = getSeverityColor(issue.severity);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...COLORS.border);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 4, 4, 'FD');

    // Left accent stripe
    doc.setFillColor(...sevColor);
    doc.rect(margin, y, 4, cardHeight, 'F');

    // Severity pill
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...sevColor);
    doc.text(issue.severity.toUpperCase(), margin + 12, y + 15);

    // Issue title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.ink);
    doc.text(issue.title, margin + 78, y + 15);

    let cursorY = y + 30;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...COLORS.ink);
    doc.text(expLines, margin + 12, cursorY);
    cursorY += expLines.length * 11 + 3;

    doc.setFontSize(8.3);
    doc.setTextColor(...COLORS.muted);
    doc.text(whyLines, margin + 12, cursorY);
    cursorY += whyLines.length * 10.5 + 3;

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.ink);
    doc.text(recLines, margin + 12, cursorY);

    y += cardHeight + 8;
  }

  // Limitations section
  ensureSpace(100);
  y += 10;
  doc.setFillColor(...COLORS.surface);
  doc.setDrawColor(...COLORS.border);
  const limLines = result.limitations.flatMap((line) =>
    doc.splitTextToSize(`• ${line}`, contentWidth - 28)
  );
  const limBoxHeight = 32 + limLines.length * 11.5;
  ensureSpace(limBoxHeight + 12);
  doc.roundedRect(margin, y, contentWidth, limBoxHeight, 5, 5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.ink);
  doc.text('Analysis Limitations', margin + 14, y + 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.muted);
  doc.text(limLines, margin + 14, y + 34);

  // Add footer to every page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(...COLORS.border);
    doc.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    doc.text(
      `Generated by ${BRAND_NAME}  |  ${BRAND_WEBSITE}`,
      margin,
      pageHeight - 20
    );
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 20, {
      align: 'right',
    });
  }

  const slugBase = result.source.label
    .replace(/^https?:\/\//i, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'website';
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `seo-report-${slugBase}-${dateStamp}.pdf`;

  doc.save(fileName);
  return fileName;
}
