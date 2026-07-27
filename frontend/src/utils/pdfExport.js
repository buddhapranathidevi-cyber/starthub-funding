import jsPDF from 'jspdf';

const MARGIN = 48;
const PAGE_WIDTH = 612; // US Letter, points
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

/**
 * Minimal, dependency-light PDF report builder. Not a pixel-perfect copy of
 * the page — a clean, readable summary of the "reviewed" record so a founder
 * or investor can save/print/share it outside the app.
 */
class ReportBuilder {
  constructor(title) {
    this.doc = new jsPDF({ unit: 'pt', format: 'letter' });
    this.y = MARGIN;
    this.title(title);
  }

  ensureSpace(lineHeight) {
    if (this.y + lineHeight > 792 - MARGIN) {
      this.doc.addPage();
      this.y = MARGIN;
    }
  }

  title(text) {
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(20);
    this.doc.text(text, MARGIN, this.y);
    this.y += 28;
    this.doc.setDrawColor(200);
    this.doc.line(MARGIN, this.y, PAGE_WIDTH - MARGIN, this.y);
    this.y += 20;
  }

  heading(text) {
    this.ensureSpace(24);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(13);
    this.doc.setTextColor(20);
    this.doc.text(text, MARGIN, this.y);
    this.y += 18;
  }

  paragraph(text) {
    if (!text) return;
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(10.5);
    this.doc.setTextColor(40);
    const lines = this.doc.splitTextToSize(String(text), CONTENT_WIDTH);
    lines.forEach((line) => {
      this.ensureSpace(14);
      this.doc.text(line, MARGIN, this.y);
      this.y += 14;
    });
    this.y += 8;
  }

  // Renders a row of label/value stat pairs, wrapping to a new row every
  // `perRow` items — used for the small stat grids on the detail pages.
  statGrid(pairs, perRow = 2) {
    const colWidth = CONTENT_WIDTH / perRow;
    this.ensureSpace(40);
    const rowStartY = this.y;
    let maxRowHeight = 0;

    pairs.forEach((pair, i) => {
      const col = i % perRow;
      const row = Math.floor(i / perRow);
      const x = MARGIN + col * colWidth;
      const y = rowStartY + row * 40;

      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(8.5);
      this.doc.setTextColor(120);
      this.doc.text(pair.label.toUpperCase(), x, y);

      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(12);
      this.doc.setTextColor(20);
      this.doc.text(String(pair.value ?? '—'), x, y + 16);

      maxRowHeight = Math.max(maxRowHeight, (row + 1) * 40);
    });

    this.y = rowStartY + maxRowHeight + 12;
  }

  tags(list) {
    if (!list?.length) return;
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(9.5);
    this.doc.setTextColor(90);
    this.ensureSpace(14);
    this.doc.text(list.join('  ·  '), MARGIN, this.y);
    this.y += 20;
  }

  footer(note) {
    this.doc.setFont('helvetica', 'italic');
    this.doc.setFontSize(8);
    this.doc.setTextColor(150);
    this.doc.text(note, MARGIN, 792 - 28);
  }

  save(filename) {
    this.doc.save(filename);
  }
}

const formatMoney = (n) => {
  if (!n) return '—';
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${Math.round(n / 1000)}K`;
  return `$${n}`;
};

const slug = (s) =>
  String(s || 'document')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const downloadStartupPdf = (startup) => {
  const report = new ReportBuilder(startup.name);
  report.paragraph(startup.tagline);
  report.tags(startup.industry);

  report.statGrid(
    [
      { label: 'Stage', value: startup.stage?.replace('-', ' ') },
      { label: 'Total raised', value: formatMoney(startup.totalRaised) },
      { label: 'Team size', value: startup.teamSize || '—' },
      { label: 'Location', value: startup.location || '—' },
    ],
    2
  );

  if (startup.description) {
    report.heading('About');
    report.paragraph(startup.description);
  }

  if (startup.fundingRounds?.length) {
    report.heading('Funding history');
    startup.fundingRounds.forEach((round) => {
      const year = round.announcedDate ? new Date(round.announcedDate).getFullYear() : '—';
      report.paragraph(
        `${(round.roundType || '').replace('-', ' ')} — ${formatMoney(round.amount)} — lead: ${
          round.leadInvestor?.firmName || '—'
        } — ${year}`
      );
    });
  }

  report.footer(`Generated from StartupHub on ${new Date().toLocaleDateString()}`);
  report.save(`${slug(startup.name)}-startup-profile.pdf`);
};

export const downloadFundingRequestPdf = (request) => {
  const report = new ReportBuilder(request.title);
  report.paragraph(request.startup?.name ? `Startup: ${request.startup.name}` : '');
  report.tags(request.industry);

  report.statGrid(
    [
      { label: 'Requesting', value: formatMoney(request.amountRequested) },
      { label: 'Stage', value: request.stage?.replace('-', ' ') },
      { label: 'Min check', value: formatMoney(request.minCheckSize) },
      { label: 'Status', value: request.status?.replace('-', ' ') },
    ],
    2
  );

  if (request.pitchSummary) {
    report.heading('Pitch summary');
    report.paragraph(request.pitchSummary);
  }

  if (request.useOfFunds) {
    report.heading('Use of funds');
    report.paragraph(request.useOfFunds);
  }

  report.heading('Investor interest');
  report.paragraph(`${request.interestedInvestors?.length || 0} investor(s) currently interested.`);

  report.footer(`Generated from StartupHub on ${new Date().toLocaleDateString()}`);
  report.save(`${slug(request.title)}-funding-request.pdf`);
};
