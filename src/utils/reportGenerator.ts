import { jsPDF } from 'jspdf';
import {
  CalculationResult,
  CostEstimatorInput,
  CostEstimatorResult,
  CurrencyCode,
  SavedCalculationRecord,
  SurfaceComparisonItem,
  TankSizingInput,
  TankSizingResult,
} from '../types/rainwater';
import { formatCurrency, formatNumber, TANK_MATERIAL_RATES } from './calculations';

export interface PdfReportPayload {
  projectName: string;
  cityLabel?: string;
  calculationDate: string;
  calculation: CalculationResult;
  surfaceComparison?: SurfaceComparisonItem[];
  tankInput?: TankSizingInput;
  tankResult?: TankSizingResult;
  costInput?: CostEstimatorInput;
  costResult?: CostEstimatorResult;
  currency?: CurrencyCode;
}

export function generatePdfReport(payload: PdfReportPayload): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Top Header Band (Forest Green)
  doc.setFillColor(20, 83, 45);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('RAINWATER HARVESTING POTENTIAL REPORT', margin, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Project: ${payload.projectName || 'Rooftop Rainwater Assessment'}`, margin, 20);
  doc.text(`Generated: ${payload.calculationDate}`, pageWidth - margin, 20, { align: 'right' });

  y = 40;

  const addSectionHeader = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(240, 247, 242);
    doc.rect(margin, y, contentWidth, 7.5, 'F');
    doc.setTextColor(20, 83, 45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(title, margin + 3, y + 5.2);
    y += 11;
  };

  const addKeyValueRow = (label: string, value: string) => {
    ensureSpace(7);
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(label, margin + 2, y);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(value, pageWidth - margin - 2, y, { align: 'right' });

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
    y += 6.5;
  };

  const { calculation } = payload;

  // 1. Project & Input Summary
  addSectionHeader('1. Project & Catchment Parameters');
  addKeyValueRow('Project / Site Name', payload.projectName || 'Untitled Rooftop Assessment');
  if (payload.cityLabel) {
    addKeyValueRow('Location / Reference City', payload.cityLabel);
  }
  addKeyValueRow(
    'Entered Roof Dimensions',
    `${formatNumber(calculation.lengthInput, 2)} x ${formatNumber(calculation.widthInput, 2)} ${calculation.dimensionUnit}`
  );
  addKeyValueRow(
    'Metric Dimensions',
    `${formatNumber(calculation.lengthMetres, 2)} m x ${formatNumber(calculation.widthMetres, 2)} m`
  );
  addKeyValueRow('Total Roof Catchment Area (A)', `${formatNumber(calculation.roofAreaSqM, 2)} m²`);
  addKeyValueRow('Selected Roof Surface', calculation.surfaceLabel);
  addKeyValueRow('Applied Runoff Coefficient (C)', calculation.runoffCoefficient.toFixed(2));
  addKeyValueRow(
    'Rainfall Depth (R)',
    `${formatNumber(calculation.rainfallInput, 2)} ${calculation.rainfallUnit} (${formatNumber(calculation.rainfallMm, 1)} mm)`
  );
  addKeyValueRow(
    'Rainfall Reporting Period',
    calculation.rainfallPeriod === 'annual' ? 'Annual Rainfall Total' : 'Individual Rainfall Event'
  );

  y += 3;

  // 2. Mathematical Model & Step-by-Step Calculation
  addSectionHeader('2. Mathematical Model & Step-by-Step Calculation');
  ensureSpace(26);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Formula: V = A x R x C   (1 mm rainfall on 1 m² = 1 litre)', margin + 2, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Step 1 (Catchment Area): A = ${formatNumber(calculation.lengthMetres, 2)} m x ${formatNumber(calculation.widthMetres, 2)} m = ${formatNumber(calculation.roofAreaSqM, 2)} m²`,
    margin + 2,
    y
  );
  y += 5.5;
  doc.text(
    `Step 2 (Rainfall Depth in mm): R = ${formatNumber(calculation.rainfallMm, 2)} mm`,
    margin + 2,
    y
  );
  y += 5.5;
  doc.text(
    `Step 3 (Harvestable Volume): V = ${formatNumber(calculation.roofAreaSqM, 2)} x ${formatNumber(calculation.rainfallMm, 2)} x ${calculation.runoffCoefficient.toFixed(2)} = ${formatNumber(calculation.volumeLitres, 2)} litres`,
    margin + 2,
    y
  );
  y += 8;

  // Prominent Result Box
  ensureSpace(22);
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(margin, y, contentWidth, 18, 2, 2, 'FD');

  doc.setTextColor(20, 83, 45);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  const periodDescriptor =
    calculation.rainfallPeriod === 'annual' ? 'ESTIMATED ANNUAL COLLECTION' : 'ESTIMATED EVENT COLLECTION';
  doc.text(periodDescriptor, margin + 5, y + 6.5);

  doc.setFontSize(14);
  doc.text(
    `${formatNumber(calculation.volumeLitres, 0)} Litres  (${formatNumber(calculation.volumeKilolitres, 2)} KL / ${formatNumber(calculation.volumeCubicMetres, 2)} m³)`,
    margin + 5,
    y + 13.5
  );
  y += 24;

  // 3. Roof Surface Comparison
  if (payload.surfaceComparison && payload.surfaceComparison.length > 0) {
    addSectionHeader('3. Roof Surface Comparison (Identical Area & Rainfall)');
    for (const item of payload.surfaceComparison) {
      addKeyValueRow(
        `${item.label} (C = ${item.coefficient.toFixed(2)})`,
        `${formatNumber(item.volumeLitres, 0)} L (${formatNumber(item.volumeKilolitres, 2)} KL) · ${item.percentOfHighest}%`
      );
    }
    y += 3;
  }

  // 4. Tank Sizing Information
  if (payload.tankResult && payload.tankResult.isValid && payload.tankInput) {
    addSectionHeader('4. Water Tank Sizing Estimate');
    addKeyValueRow('Target Consumers', `${payload.tankInput.numberOfPeople} people`);
    addKeyValueRow(
      'Daily Water Demand',
      `${formatNumber(payload.tankResult.dailyWaterDemandLitres, 0)} L/day (${payload.tankInput.consumptionPerPersonLitres} L/person/day)`
    );
    addKeyValueRow('Target Storage Duration', `${payload.tankInput.storageDays} days`);
    addKeyValueRow(
      'Suggested Tank Capacity',
      `${formatNumber(payload.tankResult.suggestedCapacityLitres, 0)} L (${formatNumber(payload.tankResult.suggestedCapacityKl, 2)} KL)`
    );
    addKeyValueRow(
      'Harvested Rainwater Storable',
      `${payload.tankResult.percentOfCollectionStored}% (${formatNumber(payload.tankResult.storedVolumeLitres, 0)} L)`
    );
    y += 3;
  }

  // 5. Preliminary Cost Estimation
  if (payload.costResult && payload.costResult.isValid && payload.costInput) {
    const currency = payload.currency ?? 'INR';
    addSectionHeader('5. Preliminary Cost Estimation (Approximate)');
    addKeyValueRow('Tank Material', TANK_MATERIAL_RATES[payload.costInput.tankMaterial].label);
    addKeyValueRow('Estimated Tank Cost', formatCurrency(payload.costResult.tankCost, currency));
    addKeyValueRow('Gutters & Conveyance Pipes', formatCurrency(payload.costResult.pipeAndGutterCost, currency));
    addKeyValueRow('Filtration Unit', formatCurrency(payload.costResult.filterCost, currency));
    addKeyValueRow('Installation & Labour', formatCurrency(payload.costResult.installationCost, currency));
    addKeyValueRow('Other Optional Expenses', formatCurrency(payload.costResult.otherExpenses, currency));
    addKeyValueRow('Total Approximate Project Cost', formatCurrency(payload.costResult.totalEstimatedCost, currency));
    y += 3;
  }

  // 6. Important Assumptions & Limitations
  addSectionHeader('Engineering Assumptions & Limitations');
  ensureSpace(28);
  const notes = [
    '• Runoff coefficients (Metal/GI: 0.90, Concrete RCC: 0.80, Clay Tile: 0.75) are illustrative planning values and should be verified against local engineering codes (e.g., IS 15797 / CPWD) and roof pitch/condition.',
    '• First-flush diversion losses (typically the first 1–2 mm of a storm event) and filter efficiency losses are not deducted automatically from gross collection V = A x R x C.',
    '• Tank sizing is a planning-level balance estimate; final structural sizing requires dry-spell rainfall distribution analysis, overflow routing, and site soil/foundation checks.',
    '• Cost estimates use user-configured rates and represent approximate budgeting figures rather than verified contractor quotations.',
  ];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  for (const note of notes) {
    const lines = doc.splitTextToSize(note, contentWidth - 4) as string[];
    ensureSpace(lines.length * 4.2 + 2);
    doc.text(lines, margin + 2, y);
    y += lines.length * 4.2 + 1.5;
  }

  // Footer across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Rainwater Harvesting Potential Calculator · MLR Institute of Technology (CSE-F)',
      margin,
      pageHeight - 9
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 9, { align: 'right' });
  }

  const safeSlug = (payload.projectName || 'rainwater-report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`${safeSlug || 'rainwater-report'}.pdf`);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportHistoryToCsv(records: SavedCalculationRecord[]): void {
  const headers = [
    'Date & Time',
    'Project Name',
    'City',
    'Length',
    'Width',
    'Dimension Unit',
    'Roof Area (m2)',
    'Rainfall',
    'Rainfall Unit',
    'Rainfall (mm)',
    'Period',
    'Roof Surface',
    'Runoff Coefficient',
    'Collection (Litres)',
    'Collection (KL)',
    'Collection (m3)',
  ];

  const rows = records.map((r) => [
    new Date(r.createdAt).toLocaleString(),
    r.projectName,
    r.cityLabel || '-',
    r.lengthInput,
    r.widthInput,
    r.dimensionUnit,
    r.roofAreaSqM,
    r.rainfallInput,
    r.rainfallUnit,
    r.rainfallMm,
    r.rainfallPeriod === 'annual' ? 'Annual Rainfall' : 'Rainfall Event',
    r.surfaceLabel,
    r.runoffCoefficient,
    r.volumeLitres,
    r.volumeKilolitres,
    r.volumeCubicMetres,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rainwater-calculations-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAppBackupJson(data: unknown, filename = 'rainwater-calculator-backup.json'): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
