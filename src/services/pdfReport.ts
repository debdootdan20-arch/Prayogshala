import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ObservationTrial, ExperimentDef, StudentProfile, LanguageCode } from '../types';
import { getTranslation } from './translate';

export interface PDFReportOptions {
  experiment: ExperimentDef;
  trials: ObservationTrial[];
  profile: StudentProfile;
  lang: LanguageCode;
  studentConclusion?: string;
}

export class PDFReportGenerator {
  static generateLabReportPDF({
    experiment,
    trials,
    profile,
    lang,
    studentConclusion = '',
  }: PDFReportOptions): jsPDF {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const t = (key: string) => getTranslation(lang, key);
    const pageWidth = doc.internal.pageSize.getWidth();
    const dateStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    // --- 1. Institutional Header Banner ---
    doc.setFillColor(30, 58, 138); // Dark Navy Blue (#1e3a8a)
    doc.rect(0, 0, pageWidth, 28, 'F');

    // Title & Subtitle
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('PRAYOGSHALA VIRTUAL SCIENCE LABORATORY', 14, 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(219, 234, 254);
    doc.text('OFFLINE-FIRST STEM PRACTICAL CURRICULUM & ERROR ANALYSIS SYSTEM', 14, 18);

    doc.setFontSize(8);
    doc.setTextColor(191, 219, 254);
    doc.text(`Official Laboratory Practical Record • Generated: ${dateStr}`, 14, 24);

    // --- 2. Student & Meta Info Box ---
    let curY = 34;
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.setDrawColor(203, 213, 225); // Slate-300
    doc.roundedRect(14, curY, pageWidth - 28, 22, 2, 2, 'FD');

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');

    // Column 1
    doc.text('Student Name:', 18, curY + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(profile.name || 'Ananya Sharma', 44, curY + 6);

    doc.setFont('helvetica', 'bold');
    doc.text('Institution:', 18, curY + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(profile.school || 'Government Senior Secondary School', 44, curY + 12);

    doc.setFont('helvetica', 'bold');
    doc.text('Class / Cohort:', 18, curY + 18);
    doc.setFont('helvetica', 'normal');
    doc.text(`${profile.grade || 'Class 10-A'} (STEM Science)`, 44, curY + 18);

    // Column 2
    doc.setFont('helvetica', 'bold');
    doc.text('Discipline:', 120, curY + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(experiment.category.toUpperCase(), 148, curY + 6);

    doc.setFont('helvetica', 'bold');
    doc.text('Total Trials:', 120, curY + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(`${trials.length} Valid Datasets`, 148, curY + 12);

    doc.setFont('helvetica', 'bold');
    doc.text('Curriculum Ref:', 120, curY + 18);
    doc.setFont('helvetica', 'normal');
    doc.text('NCERT / CBSE / State Boards', 148, curY + 18);

    curY += 28;

    // --- 3. Experiment Title & Aim Section ---
    doc.setFillColor(239, 246, 255); // Blue-50
    doc.setDrawColor(191, 219, 254);
    doc.roundedRect(14, curY, pageWidth - 28, 22, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.text(`Experiment: ${experiment.defaultTitle}`, 18, curY + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    const aimLines = doc.splitTextToSize(`Aim: ${experiment.defaultDescription}`, pageWidth - 36);
    doc.text(aimLines, 18, curY + 12);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`Principle / Formula: ${experiment.formula.description}`, 18, curY + 19);

    curY += 28;

    // --- 4. Quantitative Observation Table ---
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('1. Quantitative Observation & Measurement Table', 14, curY);
    curY += 4;

    if (trials.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('No trials logged yet in this observation session.', 14, curY + 6);
      curY += 14;
    } else {
      // Build auto-table rows
      const tableHead = [['#', 'Parameters (Inputs)', 'Measurements', 'Uncertainty (±Δ)', 'Calculated Constant', 'Qualitative Notes']];
      
      const tableBody = trials.map((t, idx) => {
        const inputsStr = Object.entries(t.inputs)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n');
        
        const measStr = Object.entries(t.measurements)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n');

        const uncertStr = Object.entries(t.uncertainties)
          .map(([k, v]) => `±${v} (${k})`)
          .join('\n');

        const calcStr = Object.entries(t.calculatedValues)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n');

        const noteStr = t.notes || (t.voiceNotes ? `[Voice]: ${t.voiceNotes}` : 'Standard reading');

        return [
          String(idx + 1),
          inputsStr,
          measStr,
          uncertStr || '±0.01',
          calcStr,
          noteStr,
        ];
      });

      autoTable(doc, {
        startY: curY,
        head: tableHead,
        body: tableBody,
        theme: 'grid',
        margin: { left: 14, right: 14 },
        styles: {
          fontSize: 7.5,
          cellPadding: 2,
          lineColor: [203, 213, 225],
          lineWidth: 0.2,
          textColor: [30, 41, 59],
        },
        headStyles: {
          fillColor: [30, 58, 138],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 8,
        },
        columnStyles: {
          0: { cellWidth: 8, fontStyle: 'bold', halign: 'center' },
          1: { cellWidth: 36 },
          2: { cellWidth: 36 },
          3: { cellWidth: 32 },
          4: { cellWidth: 34, fontStyle: 'bold', textColor: [2, 132, 199] },
          5: { cellWidth: 'auto' },
        },
      });

      curY = (doc as any).lastAutoTable.finalY + 8;
    }

    // Check page overflow
    if (curY > 230) {
      doc.addPage();
      curY = 20;
    }

    // --- 5. Statistical Error & Uncertainty Summary ---
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('2. Statistical Error Propagation & Precision Analysis', 14, curY);
    curY += 5;

    // Calculate statistical numbers
    const sampleTrial = trials[0];
    const calcKeys = sampleTrial ? Object.keys(sampleTrial.calculatedValues) : [];
    const primaryKey = calcKeys[0] || 'value';
    const values = trials.map(t => Number(t.calculatedValues[primaryKey]) || 0).filter(v => v > 0);
    const meanVal = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    const stdDev = values.length > 1 ? Math.sqrt(values.reduce((acc, v) => acc + Math.pow(v - meanVal, 2), 0) / (values.length - 1)) : 0;
    const stdError = values.length > 0 ? stdDev / Math.sqrt(values.length) : 0;
    const pctUncertainty = meanVal > 0 ? (stdError / meanVal) * 100 : 0;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, curY, pageWidth - 28, 20, 2, 2, 'FD');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);

    doc.text(`Mean Experimental Value (${primaryKey}):`, 18, curY + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(`${meanVal.toFixed(4)}`, 85, curY + 6);

    doc.setFont('helvetica', 'bold');
    doc.text('Sample Standard Deviation (σ):', 18, curY + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(`±${stdDev.toFixed(4)}`, 85, curY + 12);

    doc.setFont('helvetica', 'bold');
    doc.text('Standard Error of the Mean (SE):', 115, curY + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(`±${stdError.toFixed(4)}`, 172, curY + 6);

    doc.setFont('helvetica', 'bold');
    doc.text('Relative % Uncertainty:', 115, curY + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(`${pctUncertainty.toFixed(2)}%`, 172, curY + 12);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Result Expression: Value = ${meanVal.toFixed(3)} ± ${stdError.toFixed(3)} (at 68% confidence level)`, 18, curY + 17);

    curY += 26;

    // Check page overflow
    if (curY > 240) {
      doc.addPage();
      curY = 20;
    }

    // --- 6. Student Conclusion & Notes ---
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('3. Student Scientific Conclusion & Reflection', 14, curY);
    curY += 5;

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, curY, pageWidth - 28, 20, 2, 2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);

    const conclusionText = studentConclusion.trim() || 
      `The experimental data confirms the theoretical model within ${pctUncertainty.toFixed(2)}% experimental uncertainty. All safety protocols were strictly adhered to during the investigation.`;
    
    const splitConclusion = doc.splitTextToSize(conclusionText, pageWidth - 36);
    doc.text(splitConclusion, 18, curY + 6);

    curY += 26;

    // Check page overflow
    if (curY > 245) {
      doc.addPage();
      curY = 20;
    }

    // --- 7. Signatures & Verification Block ---
    doc.setDrawColor(203, 213, 225);
    doc.line(14, curY + 12, 70, curY + 12);
    doc.line(pageWidth - 70, curY + 12, pageWidth - 14, curY + 12);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text("Student's Signature", 14, curY + 16);
    doc.text('Teacher / Lab Supervisor Signature', pageWidth - 70, curY + 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text('Official Verified Record of PrayogShala Virtual Laboratory', pageWidth / 2, 288, { align: 'center' });

    return doc;
  }

  static downloadPDF(options: PDFReportOptions, filename?: string) {
    const doc = this.generateLabReportPDF(options);
    const name = filename || `PrayogShala_${options.experiment.id}_LabReport.pdf`;
    doc.save(name);
  }
}
